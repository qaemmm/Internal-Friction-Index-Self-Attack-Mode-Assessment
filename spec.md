# 技术规格说明书 (Technical Specification)
**项目**: 内耗指数 & 自我攻击模式测评
**版本**: MVP-1.0 (Current Stable)
**日期**: 2025-12-09

---

## 1. 项目概述
本项目是一个基于 Web 的心理测评应用，旨在评估用户的"内耗指数"及"自我攻击模式"。应用采用纯前端架构（Vanilla JS + HTML5 + CSS3），无后端依赖，通过本地计算生成测评报告。

## 2. 系统架构

### 2.1 技术栈
- **核心**: 原生 JavaScript (ES6+)
- **UI**: HTML5, CSS3 (Flexbox/Grid), Chart.js (雷达图)
- **数据**: JSON (静态文件存储)
- **运行环境**: 浏览器 (需本地 HTTP 服务器支持，解决 CORS 问题)

### 2.2 目录结构
```
root/
├── index.html          # 单页应用入口 (SPA结构)
├── css/
│   ├── reset.css       # 样式重置
│   ├── variables.css   # 设计系统 (颜色/字体变量)
│   └── style.css       # 核心样式表
├── js/
│   ├── app.js          # UI 控制器 & 业务逻辑
│   └── calculator.js   # 核心评分算法
└── data/
    ├── questions.json  # 测评题目库
    └── results.json    # 测评结果/画像文案库
```

---

## 3. 核心逻辑规范

### 3.1 状态管理 (`app.js`)
应用采用简单的状态机管理页面流转：
1.  **Landing (首页)**: 初始化数据加载。
2.  **Quiz (答题页)**: 
    -   **单题模式**: 每次只渲染当前题目。
    -   **导航逻辑**: 
        -   选择选项 -> 更新状态 -> 自动跳转下一题 (300ms 延迟)。
        -   支持"上一题"回退修改。
        -   最后一题显示"查看结果"。
3.  **Result (结果页)**: 计算得分 -> 渲染图表 -> 展示文案。

### 3.2 数据模型

#### 题目数据 (`questions.json`)
```json
{
  "id": 1,
  "dimension": "R",  // 维度: R(反刍), S(自责), P(完美), A(行动瘫痪)
  "text": "题目内容...",
  "reverse": false   // 是否反向计分 (true: 1->5, 5->1)
}
```

#### 结果数据 (`results.json`)
包含 `personaTypes` (6种人格画像) 和 `dimensionDescriptions` (4个维度的高中低分描述)。

### 3.3 评分算法 (`calculator.js`)

**计分规则**:
-   **正向题**: 选项值 (1-5) 即为得分。
-   **反向题**: `6 - 选项值`。

**维度计算**:
-   **R (Rumination)**: 题 1-6 总分 / 6
-   **S (Self-Attack)**: 题 7-12 总分 / 6
-   **P (Perfectionism)**: 题 13-18 总分 / 6
-   **A (Action Paralysis)**: 题 19-24 总分 / 6
-   **Total**: 四维度平均分

**等级判定**:
-   **Low**: Score ≤ 2.4
-   **Medium**: 2.5 ≤ Score ≤ 3.3
-   **High**: Score ≥ 3.4

**人格匹配逻辑**:
1.  **Type 5 (高压混合型)**: Total = High
2.  **Type 6 (低内耗型)**: Total = Low
3.  **Type 1 (情绪反刍&自责)**: R = High && S = High
4.  **Type 2 (完美主义&拖延)**: P = High && A = High
5.  **Type 3 (思考型)**: R = High && A != High
6.  **Type 4 (行动瘫痪型)**: A = High && R != High
7.  **Default**: 中等程度内耗

---

## 4. 当前状态与已知问题

### 4.1 已修复问题 (Fixed)
-   **JSON 语法错误**: 修复了 `questions.json` 和 `results.json` 中未转义的双引号问题（全部替换为单引号）。
-   **导航逻辑失效**: 修复了 `app.js` 中 `updateNavButtons` 函数丢失导致点击选项报错的问题。
-   **缓存问题**: 数据加载请求已添加 `?t=timestamp` 防止浏览器缓存旧数据。

### 4.2 运行要求
由于浏览器安全策略（CORS），不能直接双击 `index.html` 打开，必须使用本地服务器：
```bash
python -m http.server 8000
# 或
npx http-server -p 8000
```

---

## 5. 后续规划 (MVP-2)

### 5.1 体验优化
-   [ ] **Loading 页**: 在提交答案后增加 3-5 秒的"分析中"动画，提升专业感。
-   [ ] **视觉增强**: 引入微动效（按钮缩放、页面切换淡入淡出）。

### 5.2 商业化预埋
-   [ ] **结果分层**: 
    -   免费版: 仅展示雷达图 + 核心关键词。
    -   付费版 (Mock): 模糊处理详细建议，提示付费解锁。

### 5.3 分享裂变
-   [ ] **海报生成**: 使用 `html2canvas` 生成包含结果雷达图和二维码的分享海报。
