export interface ReferenceItem {
  id: string;
  fileName: string;
  src: string;
  title: string;
  category: string;
  note: string;
}

const REF_DIR = '/参考封面';

export const REFERENCES: ReferenceItem[] = [
  {
    id: 'ref-01',
    fileName: '01_设计审美_风格关键词.png',
    src: `${REF_DIR}/01_设计审美_风格关键词.png`,
    title: '设计审美 · 风格关键词',
    category: '设计审美',
    note: '荧光黄标签 + 人物居中的大字报，把 4 个风格关键词做成小卡片，信息多但不乱。',
  },
  {
    id: 'ref-02',
    fileName: '02_设计审美_关键词积累.png',
    src: `${REF_DIR}/02_设计审美_关键词积累.png`,
    title: '设计审美 · 关键词积累',
    category: '设计审美',
    note: '同系列第二版，黑色上衣更克制，荧光黄高亮只留给最核心的关键词。',
  },
  {
    id: 'ref-03',
    fileName: '03_11月审美积累_网页配色灵感.png',
    src: `${REF_DIR}/03_11月审美积累_网页配色灵感.png`,
    title: '11月审美积累 · 网页配色灵感',
    category: '网页配色',
    note: '手写体加荧光笔划线，四个网页配色案例围着人物排布，信息量大却很有呼吸感。',
  },
  {
    id: 'ref-04',
    fileName: '04_AI个人网页_保姆级.png',
    src: `${REF_DIR}/04_AI个人网页_保姆级.png`,
    title: 'AI + 个人网页 · 保姆级',
    category: 'AI 网页',
    note: '对话框式白底大标题加黄色笔刷收尾，思考的表情和问号让「保姆级」三个字很有戏。',
  },
  {
    id: 'ref-05',
    fileName: '05_vibecoding_高级感设计04.png',
    src: `${REF_DIR}/05_vibecoding_高级感设计04.png`,
    title: 'vibecoding · 高级感设计 04',
    category: '设计案例',
    note: '超大白色粗体搭配荧光黄数字，5 个案例像浏览器窗口一样铺满画面，系列感很强。',
  },
  {
    id: 'ref-06',
    fileName: '06_千赞视频_AI剪辑_放大镜版.png',
    src: `${REF_DIR}/06_千赞视频_AI剪辑_放大镜版.png`,
    title: '千赞视频竟然是 AI 剪的？· 放大镜版',
    category: '视频剪辑',
    note: '深蓝底加放大镜聚焦，把三张高赞封面和点赞数直接摆出来，悬念感拉满。',
  },
  {
    id: 'ref-07',
    fileName: '07_千赞视频_AI剪辑_TRENDING版.png',
    src: `${REF_DIR}/07_千赞视频_AI剪辑_TRENDING版.png`,
    title: '千赞视频竟然是 AI 剪的？· TRENDING 版',
    category: '视频剪辑',
    note: '浅蓝底色更清爽，倾斜的封面卡片和黄色手绘圈线把视线稳稳引到标题。',
  },
  {
    id: 'ref-08',
    fileName: '08_网页动效_蓝紫3D.png',
    src: `${REF_DIR}/08_网页动效_蓝紫3D.png`,
    title: '网页动效 · 蓝紫 3D',
    category: '网页动效',
    note: '白底配黑色粗标题，3D 渐变圆环和鼠标指针把「动效」变成了看得见的元素。',
  },
  {
    id: 'ref-09',
    fileName: '09_网页动效_黄白3D.png',
    src: `${REF_DIR}/09_网页动效_黄白3D.png`,
    title: '网页动效 · 黄白 3D',
    category: '网页动效',
    note: '黄色主色加 3D 浏览器窗口，人物从屏幕里伸手出来，画面动感很足。',
  },
  {
    id: 'ref-10',
    fileName: '10_设计风格_蓝白拼贴.png',
    src: `${REF_DIR}/10_设计风格_蓝白拼贴.png`,
    title: '设计风格 · 蓝白拼贴',
    category: '设计风格',
    note: '衬线大字加蓝白植物线稿，全息丝带和拼贴边框把「设计风格」做得很雅致。',
  },
  {
    id: 'ref-11',
    fileName: '11_设计审美积累_Pinterest关键词.png',
    src: `${REF_DIR}/11_设计审美积累_Pinterest关键词.png`,
    title: '设计审美积累 · Pinterest 关键词',
    category: '设计审美',
    note: '粗衬线白字压住蓝色颗粒底，中间用三张风格海报做视觉锚点，底部黑色条带收住英文关键词。',
  },
  {
    id: 'ref-12',
    fileName: '12_Howto_高级审美个人网站.png',
    src: `${REF_DIR}/12_Howto_高级审美个人网站.png`,
    title: 'Howto · 高级审美个人网站',
    category: 'AI 网页',
    note: '灰底配白色超粗标题，人物和 5 个网站案例前后穿插，紫色「拆解5个案例」标签点题。',
  },
  {
    id: 'ref-13',
    fileName: '13_设计风格_粉色Y2K拼贴.png',
    src: `${REF_DIR}/13_设计风格_粉色Y2K拼贴.png`,
    title: '设计风格 · 粉色 Y2K 拼贴',
    category: '设计风格',
    note: '黑色粗体斜排加粉色色块，千禧风 3D 银星、蓝晒植物和像素贴纸把 Y2K 味做足。',
  },
  {
    id: 'ref-14',
    fileName: '14_一句话AI广告大片_Vibecoding双封面.png',
    src: `${REF_DIR}/14_一句话AI广告大片_Vibecoding双封面.png`,
    title: '一句话 AI 广告大片 / Vibecoding 双封面',
    category: '视频封面',
    note: '左右双封面对照：左边真人出镜配大字，右边撕纸拼贴加高亮英文，适合做教程或案例合集封面。',
  },
  {
    id: 'ref-15',
    fileName: '15_GitHub可视化_项目结构.png',
    src: `${REF_DIR}/15_GitHub可视化_项目结构.png`,
    title: 'GitHub 可视化 · 快速看懂项目结构',
    category: 'AI 编程',
    note: '深棕底加白色超粗标题，倾斜的浏览器截图和 GitHub 图标占满画面，人物探头增加亲近感。',
  },
  {
    id: 'ref-16',
    fileName: '16_别只对AI说_提示词模板.png',
    src: `${REF_DIR}/16_别只对AI说_提示词模板.png`,
    title: '别只对 AI 说 · 提示词模板',
    category: 'AI 工具',
    note: '复古电脑和大字报标题形成反差，底部搜索框样式的文案把「提示词」主题直接演出来。',
  },
];
