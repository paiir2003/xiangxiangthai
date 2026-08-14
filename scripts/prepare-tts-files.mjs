import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(projectRoot, "content", "source", "content-source.json");
const outputRoot = path.join(projectRoot, "outputs", "tts", "azure-speech-studio");

const VOICES = {
  "男性": "th-TH-NiwatNeural",
  "女性": "th-TH-PremwadeeNeural",
  "中性": "th-TH-NiwatNeural",
};

const FOLDERS = {
  "男性": "male",
  "女性": "female",
  "中性": "neutral",
};

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function toSsml(text, voice) {
  return [
    '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="th-TH">',
    `  <voice name="${voice}">${escapeXml(text)}</voice>`,
    "</speak>",
    "",
  ].join("\n");
}

function csvCell(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

async function main() {
  const source = JSON.parse(await fs.readFile(sourcePath, "utf8"));
  const variantByAudioId = new Map(source.variants.map((variant) => [variant.audioNormalId, variant]));
  const rows = [];

  for (const audio of source.audio) {
    const variant = variantByAudioId.get(audio.id);
    if (!variant) throw new Error(`音频 ${audio.id} 没有对应的表达变体`);

    const voice = VOICES[audio.variantType];
    const folder = FOLDERS[audio.variantType];
    if (!voice || !folder) throw new Error(`不支持的音频类型：${audio.variantType}`);

    const targetName = path.basename(audio.path, path.extname(audio.path));
    const inputName = `${audio.itemId}__${targetName}.txt`;
    const relativeInputPath = path.posix.join(folder, inputName);
    const destination = path.join(outputRoot, folder, inputName);

    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, toSsml(variant.thai, voice), "utf8");

    rows.push({
      audioId: audio.id,
      itemId: audio.itemId,
      variantType: audio.variantType,
      voice,
      thai: variant.thai,
      inputFile: relativeInputPath,
      targetMp3Path: path.posix.join("miniprogram", audio.path),
    });
  }

  const headers = ["audioId", "itemId", "variantType", "voice", "thai", "inputFile", "targetMp3Path"];
  const csv = [
    headers.map(csvCell).join(","),
    ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(",")),
  ].join("\r\n");
  await fs.writeFile(path.join(outputRoot, "tts-manifest.csv"), `\uFEFF${csv}\r\n`, "utf8");

  const counts = rows.reduce((result, row) => {
    result[row.variantType] = (result[row.variantType] || 0) + 1;
    return result;
  }, {});
  const readme = `# 象象泰语 Azure Speech Studio 转换包

本目录从 \`content/source/content-source.json\` 自动生成，共 ${rows.length} 个 UTF-8 SSML 文本文件：

- \`male/\`：${counts["男性"] || 0} 条，声音 \`th-TH-NiwatNeural\`
- \`female/\`：${counts["女性"] || 0} 条，声音 \`th-TH-PremwadeeNeural\`
- \`neutral/\`：${counts["中性"] || 0} 条，为独立发音示例，暂用 \`th-TH-NiwatNeural\`

## 在 Speech Studio 中转换

1. 回到“我的文件”。
2. 点击“上传 > 文本文件”。
3. 先打开 \`male\` 目录，全选其中的 \`.txt\` 文件并上传。
4. 以同样方式上传 \`female\` 和 \`neutral\`。
5. 文件已写入语言和声音，不需要逐条重新选择。
6. 导出时选 MP3，建议选 \`audio-24khz-160kbitrate-mono-mp3\`。

Speech Studio 不支持直接上传 ZIP；如果使用交付的 ZIP 压缩包，必须先解压。

## 文件名与小程序路径

\`tts-manifest.csv\` 记录了每个输入文件的泰文、声音和最终 MP3 目标路径。音频导出完成后，不要手工随意改名，后续按清单归档到 \`miniprogram/audio/\`。

## 质量状态

课程文本当前仍标记为待泰语专业复核。批量转换可用于内部测试，上线前仍需检查泰文、礼貌词、发音、截断和音量。
`;
  await fs.writeFile(path.join(outputRoot, "README.md"), readme, "utf8");

  console.log(`TTS 文件已生成：${rows.length} 条（男 ${counts["男性"] || 0}／女 ${counts["女性"] || 0}／中性 ${counts["中性"] || 0}）`);
  console.log(outputRoot);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
