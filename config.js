/*
 * 靜態官網的唯一執行設定。
 * 1. productUrls：獨立部署至 ainana.c2.world 時，請填入實際產品的完整網址。
 * 2. episodes：場景短片清單。將每集上傳到 YouTube 後，把影片連結或 11 位 ID 填入 youtubeUrl 即可生效。
 */
window.AIXUEBA_CONFIG = {
  productUrls: {
    student: "/login",
    sales: "/sales",
    console: "/console",
  },
  episodes: [
    {
      id: "photo_dictation",
      tag: "EP 01 · 親子日常",
      title: "煮飯沒空？拍照報聽寫",
      pain: "晚餐煮到一半，孩子拿著單字本要聽寫。大人騰不出手，自己唸又怕發音帶偏孩子。",
      solution: "拍下作業本自動辨識單字，設定每字兩遍、間隔八秒與亂序盲聽，手機放桌角標準開唸。",
      highlights: ["一拍自動識字", "亂序防死背", "盲聽防偷看"],
      poster: "assets/episodes/photo_dictation/hook.jpg",
      duration: "0:48",
      youtubeUrl: "",
      ctaLabel: "立即體驗拍照報聽寫",
    },
    {
      id: "voxel_hard_words",
      tag: "EP 02 · 單字記憶",
      title: "難字表變方塊故事",
      pain: "孩子學英文總會累積一串「難字本」，孤零零放在單字表裡，越背越枯燥。",
      solution: "把難字和孩子喜歡的方塊主題編成微型冒險故事，內建意群呼吸斷句與中字英序腳手架。",
      highlights: ["微型故事", "冒險劇情", "意群斷句"],
      poster: "assets/episodes/voxel_hard_words/hook.jpg",
      duration: "0:50",
      youtubeUrl: "",
      ctaLabel: "試試把難字編成故事",
    },
  ],
};
