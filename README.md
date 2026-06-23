# 天下一家百业成员全球据点

一个面向中文游戏社团的 React + Leaflet 浅色风成员分布地图。页面默认从欧洲视角打开，支持拖动、缩放、点击城市标记查看成员列表，并在左侧展示成员总数、城市数量和城市成员排行榜。

## 功能

- React + Vite + Leaflet
- 深色游戏风 UI
- 成员数据字段：游戏id、所在国家、所在城市、随便说点什么、场外备注
- 城市圆形标记按成员数量动态改变大小
- 点击城市标记显示该城市成员列表
- 场外备注以对话气泡显示
- 第 24 行“鹅妹精”作为全球随机降落点独立漂浮，不计入城市标记
- 左侧统计面板显示成员总数、城市数量、城市排行榜
- 手机端响应式布局

## 代码结构

```text
.
├── index.html
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── vercel.json
├── README.md
└── src
    ├── App.jsx
    ├── main.jsx
    ├── styles.css
    └── data
        └── members.js
```

## 本地运行

```bash
pnpm install
pnpm dev
```

打开 `http://localhost:5173/`。

## 构建

```bash
pnpm build
```

构建产物会生成在 `dist/`。

## 部署到 Vercel

1. 把项目推送到 GitHub、GitLab 或 Bitbucket。
2. 登录 [Vercel](https://vercel.com/)。
3. 选择 `Add New...` -> `Project`。
4. 导入该项目仓库。
5. Vercel 通常会自动识别为 Vite 项目，保持以下配置即可：
   - Framework Preset: `Vite`
   - Install Command: `pnpm install`
   - Build Command: `pnpm build`
   - Output Directory: `dist`
6. 点击 `Deploy`。

`vercel.json` 已包含单页应用的 rewrite 配置，刷新页面不会出现 404。

## 更换真实数据

成员数据位于 `src/data/members.js`。后续接入真实数据时，只需要保持字段结构一致：

```js
{
  gameId: "游戏id",
  country: "国家",
  city: "城市",
  comment: "随便说点什么",
  sidelineNote: "场外备注"
}
```

同时在 `cityCoordinates` 中补充对应城市的经纬度即可。
