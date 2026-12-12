/* ===== 友链相关数据（唯一维护入口） =====
   ① 别人的友链：在 FRIENDS 里追加一行，页面自动生成卡片。
      name 站点名（必填，没有头像时取首字） / url 网址（留空=占位不可点）
      desc 一句话简介 / avatar 头像图片地址（可留空，加载失败自动回退首字）
   ② 本站信息：SITE_INFO 里是「申请友链」左栏展示给别人的内容，改这里即可。
      字段值用英文双引号，行尾逗号别丢。 */
window.FRIENDS = [
  { name: "himiku", url: "https://www.himiku.com/", desc: "个人博客 · 本站的友链与排版参考过它", avatar: "" },
  { name: "四次元", url: "https://yojigen.cn/", desc: "yojigen.cn · 极轻的列表式排版", avatar: "" },
  { name: "032.im", url: "https://032.im/", desc: "分区式首页的个人站", avatar: "" },
  { name: "米饭", url: "", desc: "朋友的小站 · 本站加载动画的灵感来源，链接待补", avatar: "" }
];

/* 本站信息：站点名 / 描述 / 链接 / 头像链接（都是站上真实的地址） */
window.SITE_INFO = {
  name: "御城兮黎 · 个人作品集",
  desc: "机械设计出身，爱折腾 3D、网页和一切能动手的东西。",
  url: "https://xuxiansheng336.github.io/portfolio/",
  avatar: "https://xuxiansheng336.github.io/portfolio/assets/avatar.svg",
  issues: "https://github.com/xuxiansheng336/portfolio/issues/new"
};
