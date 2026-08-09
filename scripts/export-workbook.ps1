param(
    [string]$WorkbookPath = "",
    [string]$OutputPath = ""
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot

if ([string]::IsNullOrWhiteSpace($WorkbookPath)) {
    $WorkbookPath = Join-Path $projectRoot "outputs\019fe531-74f3-73c1-a0ef-a1702665adfb\象象泰语-内容维护模板.xlsx"
}
if ([string]::IsNullOrWhiteSpace($OutputPath)) {
    $OutputPath = Join-Path $projectRoot "content\source\content-source.json"
}

$WorkbookPath = [IO.Path]::GetFullPath($WorkbookPath)
$OutputPath = [IO.Path]::GetFullPath($OutputPath)

if (-not (Test-Path -LiteralPath $WorkbookPath)) {
    throw "找不到内容工作簿：$WorkbookPath"
}

$schemas = [ordered]@{
    categories = [ordered]@{
        sheet = "场景"
        columns = [ordered]@{
            id = "id*"; title = "中文标题*"; description = "场景简介*"; order = "排序*"
            status = "状态*"; cover = "封面资源 ID"; notes = "备注"
        }
    }
    lessons = [ordered]@{
        sheet = "课程"
        columns = [ordered]@{
            id = "id*"; categoryId = "场景 ID*"; title = "课程标题*"; summary = "课程简介*"
            order = "排序*"; estimatedMinutes = "预计分钟*"; itemIds = "学习卡 ID（|分隔）*"
            dialogueIds = "对话 ID（|分隔）"; status = "状态*"; notes = "备注"
        }
    }
    items = [ordered]@{
        sheet = "学习卡"
        columns = [ordered]@{
            id = "id*"; lessonId = "课程 ID*"; order = "排序*"; chinese = "中文意思*"
            usageNote = "使用说明*"; pronunciationMeta = "声调/长短音说明*"; commonMistake = "常见错误"
            searchKeywords = "中文搜索关键词*（|分隔）"; tags = "标签（|分隔）"; difficulty = "难度*"
            reviewStatus = "审核状态*"; sourceNote = "来源/审核备注"; reviewer = "审核人"; contentVersion = "内容版本*"
        }
    }
    variants = [ordered]@{
        sheet = "表达变体"
        columns = [ordered]@{
            id = "variant_id*"; itemId = "学习卡 ID*"; type = "表达类型*"; thai = "泰文*"
            romanization = "常见罗马转写*"; chinesePronunciation = "中文辅助发音*"
            audioNormalId = "普通音频 ID*"; audioSlowId = "慢速音频 ID*"; politenessNote = "礼貌/语气说明"
            reviewStatus = "审核状态*"; reviewNote = "审核备注"; contentVersion = "内容版本*"
        }
    }
    breakdown = [ordered]@{
        sheet = "词语拆解"
        columns = [ordered]@{
            itemId = "学习卡 ID*"; order = "片段排序*"; thai = "泰文*"; romanization = "罗马转写*"
            chinese = "中文意思*"; note = "补充说明"; reviewStatus = "审核状态*"
        }
    }
    dialogues = [ordered]@{
        sheet = "对话"
        columns = [ordered]@{
            id = "id*"; lessonId = "课程 ID*"; title = "对话标题*"; context = "背景说明"
            order = "排序*"; reviewStatus = "审核状态*"; notes = "备注"
        }
    }
    dialogueTurns = [ordered]@{
        sheet = "对话轮次"
        columns = [ordered]@{
            dialogueId = "对话 ID*"; order = "轮次*"; role = "角色*"; itemId = "学习卡 ID*"
            variantType = "表达类型"; note = "补充说明"; reviewStatus = "审核状态*"
        }
    }
    audio = [ordered]@{
        sheet = "音频"
        columns = [ordered]@{
            id = "audio_id*"; itemId = "学习卡 ID*"; variantType = "表达类型*"; speed = "速度*"
            path = "文件名/云端路径*"; source = "生成来源*"; reviewStatus = "试听状态*"; notes = "备注"
        }
    }
}

function Release-ComObject([object]$Object) {
    if ($null -ne $Object) {
        [void][Runtime.InteropServices.Marshal]::ReleaseComObject($Object)
    }
}

$excel = $null
$workbook = $null
$result = [ordered]@{}

try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $excel.DisplayAlerts = $false
    $workbook = $excel.Workbooks.Open($WorkbookPath, 0, $true)

    foreach ($entry in $schemas.GetEnumerator()) {
        $schema = $entry.Value
        $sheet = $null
        $usedRange = $null
        try {
            $sheet = $workbook.Worksheets.Item($schema.sheet)
            $usedRange = $sheet.UsedRange
            $rowCount = $usedRange.Rows.Count
            $columnCount = $usedRange.Columns.Count

            $headerToColumn = @{}
            for ($column = 1; $column -le $columnCount; $column++) {
                $header = [string]$sheet.Cells.Item(2, $column).Value2
                if (-not [string]::IsNullOrWhiteSpace($header)) {
                    $headerToColumn[$header.Trim()] = $column
                }
            }

            foreach ($expectedHeader in $schema.columns.Values) {
                if (-not $headerToColumn.ContainsKey($expectedHeader)) {
                    throw "工作表 [$($schema.sheet)] 缺少列：$expectedHeader"
                }
            }

            $rows = @()
            for ($row = 3; $row -le $rowCount; $row++) {
                $record = [ordered]@{}
                $hasValue = $false
                foreach ($mapping in $schema.columns.GetEnumerator()) {
                    $value = $sheet.Cells.Item($row, $headerToColumn[$mapping.Value]).Value2
                    if ($value -is [string]) { $value = $value.Trim() }
                    if ($null -ne $value -and [string]$value -ne "") { $hasValue = $true }
                    $record[$mapping.Key] = $value
                }
                if ($hasValue) { $rows += [pscustomobject]$record }
            }
            $result[$entry.Key] = $rows
        }
        finally {
            Release-ComObject $usedRange
            Release-ComObject $sheet
        }
    }
}
finally {
    if ($null -ne $workbook) { $workbook.Close($false) }
    if ($null -ne $excel) { $excel.Quit() }
    Release-ComObject $workbook
    Release-ComObject $excel
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}

$outputDirectory = Split-Path -Parent $OutputPath
[IO.Directory]::CreateDirectory($outputDirectory) | Out-Null
$json = $result | ConvertTo-Json -Depth 12
$utf8NoBom = New-Object Text.UTF8Encoding($false)
[IO.File]::WriteAllText($OutputPath, $json, $utf8NoBom)
Write-Output "已导出内容源：$OutputPath"
