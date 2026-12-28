import type { ReferenceItem } from '../data/references';

/** 把参考封面的画面描述、本人照片和用户标题拼成一段可以直接发给生图工具的提示词 */
export function buildPrompt(reference: ReferenceItem, rawTitle: string): string {
  const lines = rawTitle
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const title = lines.length ? lines : ['（在这里写标题）'];
  const highlight = title.length > 1 ? `最后一行「${title[title.length - 1]}」` : '标题里最关键的词';
  const { look } = reference;

  return `生成一张小红书封面，竖版 3:4，1242×1656 像素。

我附了三张图：
图1 是参考封面，只参考它的构图、字体风格、配色和元素摆放。
图2 和图3 都是我本人的照片，是同一个人，封面里的人物必须是我。

【标题】
${title.map((line, index) => (title.length > 1 ? `第${index + 1}行：「${line}」` : `「${line}」`)).join('\n')}
标题一字不差，不要增删或改字。${look.title.replace('{hl}', highlight)}

【人物】
用我替换图1里的人物。脸型和五官以图3的正脸为准，发型、发色和微笑时的神态参考图2。保持真实自然，一眼能认出是我，不要磨皮变脸，也不要混入图1人物的长相。封面里只出现一个我。
动作和穿搭：${look.person}

【画面】
${look.scene}
元素内容都围绕我的标题重新设计，不要照搬图1里的图片、品牌和数字。

【配色】
${look.color}

【要求】
标题在手机缩略图里也要一眼看清，不能挡住我的脸。
除了标题，不要出现其他能读的文字、水印、平台标志、播放按钮角标和点赞数。
人物边缘干净，手指数量正确，画面清晰有质感。`;
}
