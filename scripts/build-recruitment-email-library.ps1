param(
  [Parameter(Mandatory = $true)]
  [string]$WorkbookPath,
  [Parameter(Mandatory = $true)]
  [string]$OutputPath
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

function Get-ColumnName([string]$cellReference) {
  return ([regex]::Match($cellReference, '^[A-Z]+')).Value
}

$zip = [System.IO.Compression.ZipFile]::OpenRead($WorkbookPath)
try {
  function Read-ZipText([string]$name) {
    $entry = $zip.GetEntry($name)
    if (-not $entry) { return $null }
    $reader = [IO.StreamReader]::new($entry.Open())
    try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
  }

  [xml]$workbook = Read-ZipText 'xl/workbook.xml'
  [xml]$relationships = Read-ZipText 'xl/_rels/workbook.xml.rels'

  $workbookNs = [Xml.XmlNamespaceManager]::new($workbook.NameTable)
  $workbookNs.AddNamespace('m', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main')
  $workbookNs.AddNamespace('r', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
  $relationshipNs = [Xml.XmlNamespaceManager]::new($relationships.NameTable)
  $relationshipNs.AddNamespace('p', 'http://schemas.openxmlformats.org/package/2006/relationships')

  $firstSheet = $workbook.SelectSingleNode('//m:sheets/m:sheet[1]', $workbookNs)
  $relationshipId = $firstSheet.GetAttribute('id', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
  $relationship = $relationships.SelectSingleNode("//p:Relationship[@Id='$relationshipId']", $relationshipNs)
  $target = $relationship.Target
  if ($target.StartsWith('/')) {
    $sheetPath = $target.TrimStart('/')
  } elseif ($target.StartsWith('xl/')) {
    $sheetPath = $target
  } else {
    $sheetPath = 'xl/' + $target.TrimStart('./')
  }

  $sharedStrings = @()
  $sharedStringsXml = Read-ZipText 'xl/sharedStrings.xml'
  if ($sharedStringsXml) {
    [xml]$sharedStringTable = $sharedStringsXml
    $sharedNs = [Xml.XmlNamespaceManager]::new($sharedStringTable.NameTable)
    $sharedNs.AddNamespace('m', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main')
    foreach ($item in $sharedStringTable.SelectNodes('//m:si', $sharedNs)) {
      $sharedStrings += (($item.SelectNodes('.//m:t', $sharedNs) | ForEach-Object { $_.InnerText }) -join '')
    }
  }

  [xml]$sheet = Read-ZipText $sheetPath
  $sheetNs = [Xml.XmlNamespaceManager]::new($sheet.NameTable)
  $sheetNs.AddNamespace('m', 'http://schemas.openxmlformats.org/spreadsheetml/2006/main')

  function Get-CellText($cell) {
    $type = $cell.t
    $valueNode = $cell.SelectSingleNode('./m:v', $sheetNs)
    $inlineNode = $cell.SelectSingleNode('./m:is', $sheetNs)
    if ($type -eq 's' -and $valueNode) { return $sharedStrings[[int]$valueNode.InnerText] }
    if ($type -eq 'inlineStr' -and $inlineNode) {
      return (($inlineNode.SelectNodes('.//m:t', $sheetNs) | ForEach-Object { $_.InnerText }) -join '')
    }
    if ($valueNode) { return $valueNode.InnerText }
    return ''
  }

  $templates = [System.Collections.Generic.List[object]]::new()
  foreach ($row in $sheet.SelectNodes('//m:sheetData/m:row', $sheetNs)) {
    if ([int]$row.r -lt 8) { continue }
    $values = @{}
    foreach ($cell in $row.SelectNodes('./m:c', $sheetNs)) {
      $values[(Get-ColumnName $cell.r)] = Get-CellText $cell
    }
    if (-not $values.B) { continue }
    $templates.Add([ordered]@{
      code = [string]$values.B
      name = [string]$values.C
      subject = [string]$values.D
      body = [string]$values.E
      sender = [string]$values.F
      messageType = [string]$values.G
      approvalStatus = [string]$values.H
    })
  }

  $payload = [ordered]@{
    sourceSheet = [string]$firstSheet.name
    generatedOn = (Get-Date).ToString('yyyy-MM-dd')
    templateCount = $templates.Count
    templates = $templates
  }
  $outputDirectory = Split-Path -Parent $OutputPath
  if (-not (Test-Path -LiteralPath $outputDirectory)) {
    New-Item -ItemType Directory -Path $outputDirectory | Out-Null
  }
  $json = $payload | ConvertTo-Json -Depth 6
  [IO.File]::WriteAllText($OutputPath, $json, [Text.UTF8Encoding]::new($false))
  Write-Output "Exported $($templates.Count) templates from '$($firstSheet.name)' to $OutputPath"
} finally {
  $zip.Dispose()
}
