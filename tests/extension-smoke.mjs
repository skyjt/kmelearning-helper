import fs from "node:fs";
import assert from "node:assert/strict";
import Module from "node:module";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

Module._initPaths();
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const sourceExtensionPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const chromeExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const targetArgument = process.argv.find((argument) => argument.startsWith("--target="));
const target = targetArgument?.split("=")[1] || "extension";
if (!new Set(["extension", "userscript"]).has(target)) {
  throw new Error(`unknown smoke-test target: ${target}`);
}

async function injectHelper(page) {
  if (target === "userscript") {
    await page.addScriptTag({
      path: path.join(sourceExtensionPath, "userscript", "kme-learning-helper.user.js")
    });
    return;
  }
  await page.addScriptTag({ path: path.join(sourceExtensionPath, "player-bridge.js") });
  await page.addStyleTag({ path: path.join(sourceExtensionPath, "styles.css") });
  await page.addScriptTag({ path: path.join(sourceExtensionPath, "content.js") });
}

const html = String.raw`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>江苏农商联合银行</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { padding: 24px; }
    .panelContent__VcTCG { display: flex; align-items: center; justify-content: space-between; width: 720px; min-height: 52px; margin: 8px 0; padding: 0 16px; border: 1px solid #ddd; cursor: pointer; }
    .anticon5-check { color: #246bfe; }
    .scrollBody__Jdo84 { width: 300px; border-right: 1px solid #ddd; min-height: 260px; }
    .lesson-item { padding: 12px 16px; cursor: pointer; }
    .lesson-item.active { background: #eff5ff; }
    .layout { display: flex; gap: 24px; }
  </style>
</head>
<body>
<main id="app"></main>
<script>
  const app = document.getElementById("app");
  const log = [];
  window.__mockLog = log;

  const courses = [
    { title: "网络安全意识专题培训", complete: false },
    { title: "使用正版软件推动网络安全", complete: true },
    { title: "电子邮件安全", complete: false }
  ];

  let currentCourse = 0;
  let currentLesson = 0;
  let lessonDone = [];

  function check() {
    return '<span class="anticon5-check" data-icon="check">✓</span>';
  }

  function renderCatalog() {
    history.pushState({}, "", "/jsncxyslhs/home/training/study/mock");
    app.innerHTML = '<h1>2026年6月暨网络安全意识培训</h1><p>「2个活动未完成」</p>' +
      courses.map((course, index) => (
        '<div class="panelContent__VcTCG" data-index="' + index + '">' +
        '<span>' + course.title + ' 课程</span>' +
        (course.complete ? check() : '<span>未完成</span>') +
        '</div>'
      )).join("");
    document.querySelectorAll(".panelContent__VcTCG").forEach((row) => {
      row.addEventListener("click", () => {
        currentCourse = Number(row.dataset.index);
        log.push("course:" + courses[currentCourse].title);
        renderCourse();
      });
    });
  }

  function renderCourse() {
    history.pushState({}, "", "/jsncxyslhs/home/course/study/" + currentCourse);
    lessonDone = [false, false, false];
    currentLesson = 0;
    paintCourse();
    completeCurrentSoon();
  }

  function paintCourse() {
    const lessons = ["视频一", "《树立和践行正确政绩观》（下）测试题", "文档一"];
    app.innerHTML =
      '<button id="back">返回</button>' +
      '<h1>课程内容：' + courses[currentCourse].title + '</h1>' +
      '<div class="layout"><aside class="scrollBody__Jdo84">' +
      lessons.map((lesson, index) => (
        '<div class="lesson-item ' + (index === currentLesson ? "active" : "") + '" data-index="' + index + '">' +
        '<div class="cursor-pointer"><span>' + lesson + (index === 1 ? "" : " 课程") + '</span></div>' +
        (lessonDone[index] ? check() : '<span>未完成</span>') +
        '</div>'
      )).join("") +
      '</aside><section><p>正在学习：' + lessons[currentLesson] + '</p></section></div>';

    document.getElementById("back").addEventListener("click", () => {
      courses[currentCourse].complete = true;
      log.push("back:" + courses[currentCourse].title);
      renderCatalog();
    });
    document.querySelectorAll(".lesson-item").forEach((item) => {
      item.addEventListener("click", () => {
        currentLesson = Number(item.dataset.index);
        log.push("lesson:" + lessons[currentLesson]);
        paintCourse();
        completeCurrentSoon();
      });
    });
  }

  function completeCurrentSoon() {
    setTimeout(() => {
      if (currentLesson === 1) return;
      lessonDone[currentLesson] = true;
      log.push("done:" + currentLesson);
      paintCourse();
    }, 1200);
  }

  renderCatalog();
</script>
</body>
</html>`;

const homeHtml = String.raw`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>江苏农商联合银行</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { min-height: 600px; padding: 24px; background: #f6f7f9; }
    .home-heading { margin: 24px 0 12px; }
    .home-heading-row { display: flex; align-items: center; justify-content: space-between; }
    .cursor-pointer { cursor: pointer; }
    .task-grid { display: grid; grid-template-columns: repeat(2, 320px); gap: 16px; }
    .task-card { display: flex; min-height: 64px; align-items: center; gap: 8px; padding: 16px; background: #fff; }
    .task-card img { width: 36px; height: 36px; }
    .panelContent__VcTCG { display: flex; width: 720px; min-height: 52px; align-items: center; justify-content: space-between; margin: 8px 0; padding: 0 16px; border: 1px solid #ddd; cursor: pointer; }
    .anticon5-check { color: #246bfe; }
    .lesson-item { width: 320px; min-height: 48px; padding: 12px; background: #eff5ff; }
  </style>
</head>
<body>
<main id="app"></main>
<script>
  const app = document.getElementById("app");
  window.__mockTaskLog = [];

  function check() {
    return '<span class="anticon5-check" data-icon="check">✓</span>';
  }

  function renderHome() {
    app.innerHTML =
      '<div class="home-heading"><div class="home-heading-row"><span>我的任务</span>' +
      '<div class="cursor-pointer"><span>更多</span></div></div></div>' +
      '<div class="task-section"><div class="task-grid">' +
      '<div class="task-card cursor-pointer" data-task="required">' +
      '<img src="/static/media/task_training.mock.svg" alt=""><div><p>2026年党员线上学习课程（必修）</p><span>项目</span></div></div>' +
      '<div class="task-card cursor-pointer" data-task="complete">' +
      '<img src="/static/media/task_training.mock.svg" alt=""><div><p>已完成的历史任务</p><span>项目</span>' + check() + '</div></div>' +
      '</div></div>';

    document.querySelector('[data-task="required"]').addEventListener("click", () => {
      window.__mockTaskLog.push("task:2026年党员线上学习课程（必修）");
      renderDetail();
    });
    document.querySelector('[data-task="complete"]').addEventListener("click", () => {
      window.__mockTaskLog.push("task:completed");
    });
  }

  function renderDetail() {
    history.pushState({}, "", "/jsncxyslhs/home/training/detail/task-required");
    app.innerHTML = '<h1>2026年党员线上学习课程（必修）</h1><p>2个活动</p><button id="enter-task">进入学习</button>';
    document.getElementById("enter-task").addEventListener("click", () => {
      window.__mockTaskLog.push("enter:task");
      renderTaskCatalog();
    });
  }

  function renderTaskCatalog() {
    history.pushState({}, "", "/jsncxyslhs/home/training/study/task-required");
    app.innerHTML = '<h1>2026年党员线上学习课程（必修）</h1><p>2个活动，1个活动未完成</p>' +
      '<div class="panelContent__VcTCG" data-course="first"><span>任务课程一 课程</span><span>未完成</span></div>' +
      '<div class="panelContent__VcTCG"><span>任务课程二 课程</span>' + check() + '</div>';
    document.querySelector('[data-course="first"]').addEventListener("click", () => {
      window.__mockTaskLog.push("course:任务课程一");
      history.pushState({}, "", "/jsncxyslhs/home/course/study/task-course-1");
      app.innerHTML = '<h1>课程内容：任务课程一</h1><aside class="scrollBody__Jdo84">' +
        '<div class="lesson-item active"><span>任务视频 课程</span><span>未完成</span></div></aside>';
    });
  }

  renderHome();
</script>
</body>
</html>`;

const timeShortHtml = String.raw`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>江苏农商联合银行</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { padding: 24px; }
    .course-wrap { display: flex; flex-direction: column; gap: 16px; }
    .course-main-wrap { display: flex; gap: 24px; }
    .course-main-area { width: 520px; }
    video { display: block; width: 480px; height: 270px; background: #111; }
    .root__mZMt4 { width: 340px; }
    .ant5-tabs-tab-btn { display: inline-block; margin-right: 24px; cursor: pointer; }
    .scrollBody__Jdo84 { margin-top: 18px; min-height: 180px; }
    .lesson-item.active { padding: 12px; background: #eff5ff; }
    .anticon5-check { color: #246bfe; }
  </style>
</head>
<body>
<main>
  <button id="back">返回</button>
  <section class="course-wrap">
    <header><strong>补学课程</strong><span> 收藏 </span><span>1学时</span><span>已完成</span></header>
    <div class="course-main-wrap">
      <div class="course-main-area">
        <video id="mock-video"></video>
      </div>
      <aside class="root__mZMt4">
        <nav>
          <button id="directory-tab" class="ant5-tabs-tab-btn">目录</button>
          <button id="record-tab" class="ant5-tabs-tab-btn ant5-tabs-tab-active">记录</button>
          <button class="ant5-tabs-tab-btn">评论</button>
        </nav>
        <div id="course-tab-content" class="scrollBody__Jdo84">
          <div class="course-records-root__WU_lB">
            <div>学习次数 0</div>
            <div>学习总时长 00:00:00</div>
            <div>空空如也~</div>
          </div>
        </div>
      </aside>
    </div>
  </section>
</main>
<script>
  window.__mockReplayCount = 0;
  window.__mockBackCount = 0;
  window.__mockRecordRefreshCount = 0;
  window.__mockPaused = true;
  window.__mockEnded = true;
  window.__mockCurrentTime = 1936;
  const video = document.getElementById("mock-video");
  Object.defineProperty(video, "duration", { configurable: true, get: () => 1936 });
  Object.defineProperty(video, "currentTime", {
    configurable: true,
    get: () => window.__mockCurrentTime,
    set: (value) => { window.__mockCurrentTime = Number(value) || 0; }
  });
  Object.defineProperty(video, "paused", { configurable: true, get: () => window.__mockPaused });
  Object.defineProperty(video, "ended", { configurable: true, get: () => window.__mockEnded });
  video.play = async () => {
    window.__mockReplayCount += 1;
    window.__mockPaused = false;
    window.__mockEnded = false;
  };
  video.pause = () => {
    window.__mockPaused = true;
  };
  const directoryTab = document.getElementById("directory-tab");
  const recordTab = document.getElementById("record-tab");
  const tabContent = document.getElementById("course-tab-content");
  function activateTab(activeTab) {
    [directoryTab, recordTab].forEach((tab) => {
      tab.classList.toggle("ant5-tabs-tab-active", tab === activeTab);
    });
  }
  directoryTab.addEventListener("click", () => {
    activateTab(directoryTab);
    tabContent.innerHTML = '<div class="lesson-item active"><span>补学课程 00:32:16</span>' +
      '<span class="anticon5-check" data-icon="check">✓</span></div>';
  });
  recordTab.addEventListener("click", () => {
    window.__mockRecordRefreshCount += 1;
    activateTab(recordTab);
    tabContent.innerHTML = '<div class="course-records-root__WU_lB">' +
      '<div>学习次数 0</div><div>学习总时长 00:00:00</div>' +
      '<div class="ant5-spin-spinning" aria-busy="true">加载中</div></div>';
    window.setTimeout(() => {
      if (!recordTab.classList.contains("ant5-tabs-tab-active")) return;
      tabContent.innerHTML = '<div class="course-records-root__WU_lB">' +
        '<div>学习次数 6</div><div>学习总时长 00:32:23</div>' +
        '<div>开始时间 持续时间</div></div>';
    }, 650);
  });
  document.getElementById("back").addEventListener("click", () => {
    window.__mockBackCount += 1;
  });
</script>
</body>
</html>`;

const endedRecordedHtml = String.raw`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>江苏农商联合银行</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { padding: 24px; }
    .course-wrap { display: flex; flex-direction: column; gap: 16px; }
    .course-main-wrap { display: flex; gap: 24px; }
    video { display: block; width: 480px; height: 270px; background: #111; }
    .root__mZMt4 { width: 360px; }
    .ant5-tabs-tab-btn { display: inline-block; margin-right: 24px; cursor: pointer; }
    .scrollBody__Jdo84 { margin-top: 18px; min-height: 180px; }
    .lesson-item { padding: 12px; cursor: pointer; }
    .lesson-item.active { background: #eff5ff; }
  </style>
</head>
<body>
<main>
  <button id="back">返回</button>
  <section class="course-wrap">
    <header><strong>延迟完成确认课程</strong><span> 收藏 </span><span>1学时</span></header>
    <div class="course-main-wrap">
      <video id="ended-recorded-video"></video>
      <aside class="root__mZMt4">
        <nav>
          <button id="ended-directory-tab" class="ant5-tabs-tab-btn ant5-tabs-tab-active">目录</button>
          <button id="ended-record-tab" class="ant5-tabs-tab-btn">记录</button>
          <button class="ant5-tabs-tab-btn">评论</button>
        </nav>
        <div id="ended-tab-content" class="scrollBody__Jdo84"></div>
      </aside>
    </div>
  </section>
</main>
<script>
  window.__mockEndedRecordedReplayCount = 0;
  window.__mockEndedRecordedQuizClickCount = 0;
  window.__mockEndedRecordedRefreshCount = 0;
  // KME's wrapped player can still report paused=false at the duration boundary while its
  // own completion request is settling; this is the state that previously triggered replay.
  window.__mockEndedRecordedPaused = false;
  window.__mockEndedRecordedEnded = true;
  window.__mockEndedRecordedCurrentTime = 2886;

  const endedRecordedVideo = document.getElementById("ended-recorded-video");
  Object.defineProperty(endedRecordedVideo, "duration", { configurable: true, get: () => 2886 });
  Object.defineProperty(endedRecordedVideo, "currentTime", {
    configurable: true,
    get: () => window.__mockEndedRecordedCurrentTime,
    set: (value) => { window.__mockEndedRecordedCurrentTime = Number(value) || 0; }
  });
  Object.defineProperty(endedRecordedVideo, "paused", { configurable: true, get: () => window.__mockEndedRecordedPaused });
  Object.defineProperty(endedRecordedVideo, "ended", { configurable: true, get: () => window.__mockEndedRecordedEnded });
  endedRecordedVideo.play = async () => {
    window.__mockEndedRecordedReplayCount += 1;
    window.__mockEndedRecordedPaused = false;
    window.__mockEndedRecordedEnded = false;
  };
  endedRecordedVideo.pause = () => {
    window.__mockEndedRecordedPaused = true;
  };

  const endedDirectoryTab = document.getElementById("ended-directory-tab");
  const endedRecordTab = document.getElementById("ended-record-tab");
  const endedTabContent = document.getElementById("ended-tab-content");
  function activateEndedTab(activeTab) {
    [endedDirectoryTab, endedRecordTab].forEach((tab) => {
      tab.classList.toggle("ant5-tabs-tab-active", tab === activeTab);
    });
  }
  function renderEndedDirectory() {
    activateEndedTab(endedDirectoryTab);
    endedTabContent.innerHTML =
      '<div class="lesson-item active"><span>延迟完成确认课程视频 00:48:06</span><span>未完成</span></div>' +
      '<div id="ended-recorded-quiz" class="lesson-item"><span>延迟完成确认课程-测试题</span></div>';
    document.getElementById("ended-recorded-quiz").addEventListener("click", () => {
      window.__mockEndedRecordedQuizClickCount += 1;
    });
  }
  endedDirectoryTab.addEventListener("click", renderEndedDirectory);
  endedRecordTab.addEventListener("click", () => {
    window.__mockEndedRecordedRefreshCount += 1;
    activateEndedTab(endedRecordTab);
    endedTabContent.innerHTML = '<div class="course-records-root__WU_lB">' +
      '<div>学习次数 33</div><div>学习总时长 01:21:49</div>' +
      '<div>开始时间 持续时间</div></div>';
  });
  renderEndedDirectory();
</script>
</body>
</html>`;

const quizHtml = String.raw`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>江苏农商联合银行</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { min-height: 720px; padding: 24px; }
    .course-main-content { width: 760px; }
    .mx-auto { display: flex; flex-direction: column; gap: 24px; }
    .w-full { width: 100%; }
    .question-title { margin-bottom: 12px; font-weight: 600; }
    label { display: flex; align-items: center; min-height: 30px; gap: 8px; cursor: pointer; }
    #quiz-submit { margin-top: 24px; }
    .course-main-sidebar { display: flex; gap: 12px; margin: 16px 24px; }
  </style>
</head>
<body>
<aside class="course-main-sidebar">
  <button id="quiz-lesson" class="item active" type="button">AI 测验课程</button>
  <button id="next-lesson" class="item" type="button">下一章课程</button>
</aside>
<main>
  <h1>AI 测验课程</h1>
  <section class="course-main-content">
    <div class="mx-auto flex flex-col gap-8">
      <div class="w-full" data-question="1">
        <div class="question-title">1. (单选题) 新时代的硬道理是（ ）。</div>
        <label><input type="radio" name="q1"><span>高速发展</span></label>
        <label><input type="radio" name="q1"><span>高质量发展</span></label>
        <label><input type="radio" name="q1"><span>规模扩张</span></label>
        <label><input type="radio" name="q1"><span>粗放发展</span></label>
      </div>
      <div class="w-full" data-question="2">
        <div class="question-title">2. (多选题) 完善干部考核评价机制应关注（ ）。</div>
        <label><input type="checkbox"><span>显绩与潜绩</span></label>
        <label><input type="checkbox"><span>只看短期速度</span></label>
        <label><input type="checkbox"><span>当下与长远</span></label>
        <label><input type="checkbox"><span>只看经济效益</span></label>
      </div>
      <div class="w-full" data-question="3">
        <div class="question-title">3. (判断题) 功成不必在我与功成必定有我可以统一起来。</div>
        <label><input type="radio" name="q3"><span>对</span></label>
        <label><input type="radio" name="q3"><span>错</span></label>
      </div>
    </div>
    <button id="quiz-submit" type="button">提交答案</button>
    <div id="quiz-result" style="display:none">本次测验已通过</div>
  </section>
  <section id="next-content" style="display:none">
    <h1>下一章课程</h1>
    <p>学习材料加载完成</p>
  </section>
</main>
<div id="quiz-notice" role="dialog">
  <strong>测验须知</strong>
  <span>合格分数：60 分</span>
  <span>共 3 题，请检查答案后提交。</span>
  <button id="quiz-notice-close" type="button">我知道了</button>
</div>
<div id="quiz-confirm" role="dialog" style="display:none">
  <strong>交卷提醒：确定交卷？交卷后不可撤回。</strong>
  <button type="button">取消</button>
  <button id="quiz-confirm-submit" type="button">确定交卷</button>
</div>
<script>
  window.__mockQuizSubmitCount = 0;
  window.__mockQuizConfirmCount = 0;
  window.__mockQuizNoticeCloseCount = 0;
  window.__mockQuizConfirmDelayMs = 0;
  window.__mockNextLessonCount = 0;
  window.__mockSubmittedSelections = [];
  window.__mockAiResponse = ${JSON.stringify(String.raw`\`\`\`json
{
  "answers": [
    { "question": 1, "selected": ["B"], "confidence": 0.96, "reason": "新时代强调高质量发展" },
    { "question": 2, "selected": ["A", "C"], "confidence": 0.88, "reason": "兼顾显绩潜绩与当下长远" },
    { "question": 3, "selected": ["A"], "confidence": 0.42, "reason": "两者体现境界与担当的统一" }
  ]
}
\`\`\``)};
  document.getElementById("quiz-submit").addEventListener("click", () => {
    window.__mockQuizSubmitCount += 1;
    window.setTimeout(() => {
      document.getElementById("quiz-confirm").style.display = "block";
    }, window.__mockQuizConfirmDelayMs);
  });
  document.getElementById("quiz-notice-close").addEventListener("click", () => {
    window.__mockQuizNoticeCloseCount += 1;
    document.getElementById("quiz-notice").style.display = "none";
  });
  document.getElementById("quiz-confirm-submit").addEventListener("click", () => {
    window.__mockQuizConfirmCount += 1;
    window.__mockSubmittedSelections = [...document.querySelectorAll("[data-question]")]
      .map((group) => [...group.querySelectorAll("input")].map((input) => input.checked));
    document.getElementById("quiz-confirm").style.display = "none";
    const result = document.getElementById("quiz-result");
    result.textContent = "本次测验未通过，再考一次";
    result.style.display = "block";
    if (!location.pathname.includes("quiz-ai-auto-result-failure")) {
      setTimeout(() => {
        result.textContent = "恭喜您通过本次测验";
      }, 800);
    }
  });
  document.getElementById("next-lesson").addEventListener("click", () => {
    window.__mockNextLessonCount += 1;
    document.querySelector(".course-main-content")?.remove();
    document.getElementById("quiz-notice")?.remove();
    document.getElementById("quiz-confirm")?.remove();
    document.getElementById("next-content").style.display = "block";
    document.getElementById("quiz-lesson").className = "item";
    document.getElementById("quiz-lesson").textContent = "AI 测验课程 已完成";
    document.getElementById("next-lesson").className = "item active";
  });
</script>
</body>
</html>`;

const finalPassedQuizHtml = String.raw`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>江苏农商联合银行</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { min-height: 640px; padding: 24px; }
    .course-main-sidebar { display: flex; gap: 12px; margin: 16px 24px; }
    .item { padding: 10px 12px; }
    .item.active { background: #eff5ff; }
    .course-records-root__WU_lB { margin-top: 24px; }
  </style>
</head>
<body>
<section id="course-page" class="course-wrap">
  <header><strong>《十五五》课程</strong><span> 收藏 </span><span>1学时</span><span>已完成</span></header>
  <button id="back" type="button">返回</button>
  <aside class="course-main-sidebar">
    <div id="previous-video" class="item">《十五五》课程视频 00:50:47</div>
    <div id="final-quiz" class="item active">《十五五》课程-测试题</div>
  </aside>
  <main>
    <h1>《十五五》课程-测试题</h1>
    <div id="course-reminder" role="dialog" style="display:none">
      <strong>课程提醒</strong>
      <span>你当前正在进行课程测验，是否确定关闭当前页面？</span>
      <button type="button">取 消</button>
      <button type="button">确 定</button>
    </div>
    <div>恭喜您通过本次测验</div>
    <div>合格</div>
    <div>95分</div>
    <div>您可以继续学习课程内容或再考一次</div>
    <button type="button">再考一次</button>
    <div class="course-records-root__WU_lB">
      <p>学习次数</p><p>3</p>
      <p>学习总时长</p><p>00:50:50</p>
    </div>
  </main>
</section>
<section id="returned-course-list" style="display:none">
  <h1>课程列表</h1>
  <p>已返回上一级</p>
</section>
<script>
  window.__mockFinalQuizBackCount = 0;
  window.__mockPreviousVideoClickCount = 0;
  document.getElementById("previous-video").addEventListener("click", () => {
    window.__mockPreviousVideoClickCount += 1;
    document.getElementById("course-reminder").style.display = "block";
  });
  document.getElementById("back").addEventListener("click", () => {
    window.__mockFinalQuizBackCount += 1;
    document.getElementById("course-page").remove();
    document.getElementById("returned-course-list").style.display = "block";
    history.pushState({}, "", "/jsncxyslhs/home/training/study/final-return");
  });
</script>
</body>
</html>`;

const stalledPlaybackQuizHtml = String.raw`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>江苏农商联合银行</title>
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { min-height: 640px; padding: 24px; }
    video { display: block; width: 480px; height: 270px; background: #111; }
    .course-main-sidebar { display: flex; gap: 12px; margin: 16px 24px; }
    .course-main-content { width: 760px; }
    .question-title { margin-bottom: 12px; font-weight: 600; }
    label { display: flex; min-height: 30px; align-items: center; gap: 8px; }
  </style>
</head>
<body>
<aside class="course-main-sidebar">
  <button class="item active" type="button">待切换视频课程</button>
  <button class="item" type="button">卡住后测验题</button>
</aside>
<main>
  <h1>待切换视频课程</h1>
  <section class="course-main-content">
    <video id="stalled-video"></video>
  </section>
</main>
<script>
  window.__mockStalledPlayCount = 0;
  window.__mockQuizSubmitCount = 0;
  window.__mockQuizConfirmCount = 0;
  window.__mockQuizNoticeCloseCount = 0;
  window.__mockNextLessonCount = 0;
  window.__mockAiResponse = '{"answers":[{"question":1,"selected":["B"],"confidence":0.96,"reason":"新时代强调高质量发展"}]}';
  const stalledVideo = document.getElementById("stalled-video");
  let stalledCurrentTime = 120;
  let stalledPaused = false;
  Object.defineProperty(stalledVideo, "duration", { configurable: true, get: () => 120 });
  Object.defineProperty(stalledVideo, "currentTime", {
    configurable: true,
    get: () => stalledCurrentTime,
    set: (value) => { stalledCurrentTime = Number(value) || 0; }
  });
  Object.defineProperty(stalledVideo, "paused", { configurable: true, get: () => stalledPaused });
  Object.defineProperty(stalledVideo, "ended", { configurable: true, get: () => true });
  stalledVideo.pause = () => { stalledPaused = true; };
  stalledVideo.play = () => {
    window.__mockStalledPlayCount += 1;
    stalledPaused = false;
    return new Promise(() => {});
  };

  window.__renderQuizAfterStalledPlayback = () => {
    document.body.innerHTML =
      '<aside class="course-main-sidebar">' +
        '<button id="quiz-lesson" class="item active" type="button">卡住后测验题</button>' +
        '<button id="next-lesson" class="item" type="button">下一章课程</button>' +
      '</aside>' +
      '<main><h1>卡住后测验题</h1>' +
        '<section class="course-main-content">' +
          '<div data-question="1"><div class="question-title">1. (单选题) 新时代的硬道理是（ ）。</div>' +
            '<label><input type="radio" name="q1"><span>高速发展</span></label>' +
            '<label><input type="radio" name="q1"><span>高质量发展</span></label>' +
            '<label><input type="radio" name="q1"><span>规模扩张</span></label>' +
            '<label><input type="radio" name="q1"><span>粗放发展</span></label>' +
          '</div>' +
          '<button id="quiz-submit" type="button">提交答案</button>' +
          '<div id="quiz-result" style="display:none">本次测验已通过</div>' +
        '</section>' +
        '<section id="next-content" style="display:none"><h1>下一章课程</h1><p>学习材料加载完成</p></section>' +
      '</main>' +
      '<div id="quiz-notice" role="dialog"><strong>测验须知</strong><span>共 1 题</span>' +
        '<button id="quiz-notice-close" type="button">我知道了</button></div>' +
      '<div id="quiz-confirm" role="dialog" style="display:none"><strong>确定交卷？</strong>' +
        '<button id="quiz-confirm-submit" type="button">确定交卷</button></div>';

    document.getElementById("quiz-notice-close").addEventListener("click", () => {
      window.__mockQuizNoticeCloseCount += 1;
      document.getElementById("quiz-notice").style.display = "none";
    });
    document.getElementById("quiz-submit").addEventListener("click", () => {
      window.__mockQuizSubmitCount += 1;
      document.getElementById("quiz-confirm").style.display = "block";
    });
    document.getElementById("quiz-confirm-submit").addEventListener("click", () => {
      window.__mockQuizConfirmCount += 1;
      document.getElementById("quiz-confirm").style.display = "none";
      document.getElementById("quiz-result").style.display = "block";
    });
    document.getElementById("next-lesson").addEventListener("click", () => {
      window.__mockNextLessonCount += 1;
      document.querySelector(".course-main-content")?.remove();
      document.getElementById("next-content").style.display = "block";
      document.getElementById("quiz-lesson").className = "item";
      document.getElementById("quiz-lesson").textContent = "卡住后测验题 已完成";
      document.getElementById("next-lesson").className = "item active";
    });
  };
</script>
</body>
</html>`;

const browser = await chromium.launch({
  headless: true,
  executablePath: fs.existsSync(chromeExecutable) ? chromeExecutable : undefined
});
const context = await browser.newContext();

try {
  await context.addInitScript(() => {
    window.__mockChromeStorage = {};
    window.__mockUserscriptStorage = {};
    window.chrome = {
      storage: {
        local: {
          get(defaults, callback) {
            callback({ ...defaults, ...window.__mockChromeStorage });
          },
          set(patch, callback) {
            Object.assign(window.__mockChromeStorage, patch);
            callback?.();
          }
        }
      }
    };
    window.GM_getValue = (key, fallback) => (
      Object.hasOwn(window.__mockUserscriptStorage, key)
        ? window.__mockUserscriptStorage[key]
        : fallback
    );
    window.GM_setValue = (key, value) => {
      window.__mockUserscriptStorage[key] = value;
    };
    window.GM_addStyle = (css) => {
      const style = document.createElement("style");
      style.dataset.kmeUserscript = "";
      style.textContent = css;
      document.documentElement.appendChild(style);
      return style;
    };
    window.__mockModelRequests = [];
    window.__mockAiHttpResponses = [];
    const mockModelResponse = () => JSON.stringify({
      choices: [{ message: { content: window.__mockAiResponse || '{"answers":[]}' } }]
    });
    const nextMockModelResponse = () => window.__mockAiHttpResponses.shift() || ({
      status: 200,
      statusText: "OK",
      responseText: mockModelResponse()
    });
    window.GM_xmlhttpRequest = (details) => {
      window.__mockModelRequests.push({
        transport: "userscript",
        url: details.url,
        headers: details.headers,
        body: details.data
      });
      const response = nextMockModelResponse();
      const timer = window.setTimeout(() => {
        details.onload?.(response);
      }, 60);
      return {
        abort() {
          window.clearTimeout(timer);
          details.onabort?.();
        }
      };
    };
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = String(input);
      if (!url.includes("mock-ai.example")) return nativeFetch(input, init);
      window.__mockModelRequests.push({
        transport: "extension",
        url,
        headers: init?.headers,
        body: init?.body
      });
      const response = nextMockModelResponse();
      return new Response(response.responseText, {
        status: response.status,
        statusText: response.statusText,
        headers: { "Content-Type": "application/json" }
      });
    };
  });

  await context.route("https://pc.kmelearning.com/**", (route) => {
    const requestUrl = route.request().url();
    const body = requestUrl.includes("/final-passed-result")
      ? finalPassedQuizHtml
      : (requestUrl.includes("/stalled-playback")
        ? stalledPlaybackQuizHtml
        : (requestUrl.includes("/ended-recorded")
          ? endedRecordedHtml
        : (requestUrl.includes("/time-short")
          ? timeShortHtml
          : (requestUrl.includes("/quiz-ai")
            ? quizHtml
            : (requestUrl.includes("/home/index") ? homeHtml : html)))));
    route.fulfill({ status: 200, contentType: "text/html", body });
  });

  // Expanded chapter groups are containers; only their lesson rows can be active or clicked.
  const chapterPage = await context.newPage();
  await chapterPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/chapters");
  await chapterPage.evaluate(() => {
    window.__chapterClicks = [];
    document.body.innerHTML = '<h1>分章节课程</h1><aside class="course-main-sidebar">' +
      '<div class="scrollBody__Jdo84">' + [
        ["欢迎词", [["欢迎词", "00:00:58"]]],
        ["视频综述", [["概述", "00:01:40"], ["产品发展", "00:01:49"]]],
        ["其他产品", [["产品分类", "00:01:45"]]]
      ].map(([title, lessons], group) => '<div class="chapters__COXBA ant5-collapse">' +
        '<div class="ant5-collapse-item ant5-collapse-item-active">' +
        '<div role="button" aria-expanded="true">' + title + '</div>' +
        '<div class="ant5-collapse-content ant5-collapse-content-active">' +
        lessons.map(([name, duration]) => '<div class="cursor-pointer items-center ' +
          (group === 0 ? 'bg6__fWmBI' : '') + '" style="padding:12px" data-lesson="' + name + '">' +
          '<span>' + name + '</span> <span>' + duration + '</span>' +
          (group === 0 ? '<span data-icon="check">✓</span>' : '') + '</div>').join('') +
        '</div></div></div>').join('') + '</div></aside>';
    document.querySelectorAll('[data-lesson]').forEach(row => {
      row.onclick = () => {
        window.__chapterClicks.push(row.dataset.lesson);
        document.querySelectorAll('[data-lesson]').forEach(item => item.classList.remove('bg6__fWmBI'));
        row.classList.add('bg6__fWmBI');
      };
    });
  });
  await injectHelper(chapterPage);
  await chapterPage.waitForSelector("#kme-learning-navigator");
  const chapters = await chapterPage.evaluate(() => window.__kmeLearningNavigator.inspect());
  assert.deepEqual(chapters.content.map(item => item.complete), [true, false, false, false]);
  assert.equal(chapters.nextContent, "概述 00:01:40");
  await chapterPage.evaluate(() => window.__kmeLearningNavigator.start());
  await chapterPage.waitForFunction(() => window.__chapterClicks.length === 1);
  await chapterPage.waitForTimeout(5000);
  await chapterPage.evaluate(() => window.__kmeLearningNavigator.tick("chapter-check"));
  assert.deepEqual(await chapterPage.evaluate(() => window.__chapterClicks), ["概述"],
    "a completed sibling and an expanded group must not complete the active lesson");
  await chapterPage.evaluate(() => {
    document.querySelector('[data-lesson="概述"]').insertAdjacentHTML('beforeend', '<span data-icon="check">✓</span>');
  });
  await chapterPage.evaluate(() => window.__kmeLearningNavigator.tick("chapter-completed"));
  await chapterPage.waitForFunction(() => window.__chapterClicks.length === 2);
  assert.deepEqual(await chapterPage.evaluate(() => window.__chapterClicks), ["概述", "产品发展"]);
  await chapterPage.close();

  // The training player now shares its URL with the catalog and shows two progress metrics.
  const progressPage = await context.newPage();
  await progressPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/training/study/mock");
  await progressPage.evaluate(() => {
    document.body.innerHTML = `
      <div>3个活动</div>
      <section class="course-wrap">
        <h1>视频导览</h1><span>1学时</span><button id="back">返回</button>
        <video></video>
        <aside class="course-main-sidebar"><div class="scrollBody__Jdo84">
          <div id="progress-card">
            <div class="flex items-center"><p title="示例小节">当前：<span>示例小节</span></p><span>学习中</span></div>
            <div class="flex items-center"><span aria-label="check-circle">✓</span>已观看时长 2:45 / 2:35</div>
            <div class="flex items-center">已播放进度 2:45 / 5:11</div>
            <div>需满足以上条件，方可标记为已完成</div>
          </div>
          <div class="ant5-collapse-content-box">
            <div class="group cursor-pointer items-center"><span title="视频导览">视频导览</span>
              <span>00:00:25</span><span data-icon="check">✓</span></div>
            <div class="group cursor-pointer items-center bg6__fWmBI text-primary" id="playing">
              <span title="示例小节">示例小节</span> <span>00:05:11</span><svg aria-label="53%" width="14" height="14"></svg></div>
            <div class="group cursor-pointer items-center"><span title="视频案例">视频案例</span> <span>00:03:10</span></div>
          </div>
        </div></aside>
      </section>`;
    Object.defineProperties(document.querySelector("video"), {
      duration: { value: 311 }, currentTime: { value: 165, writable: true }, paused: { value: false, writable: true }
    });
    window.__progressClicks = [];
    document.querySelector("#back").onclick = () => window.__progressClicks.push("返回");
    document.querySelector("aside").onclick = event => window.__progressClicks.push(event.target.innerText.trim());
  });
  await injectHelper(progressPage);
  await progressPage.waitForSelector("#kme-learning-navigator");
  const progressScan = await progressPage.evaluate(() => window.__kmeLearningNavigator.inspect());
  assert.deepEqual(progressScan.catalog, [], "two video lesson titles must not form a training catalog");
  assert.deepEqual(progressScan.content.map(item => item.complete), [true, false, false]);
  assert.equal(progressScan.nextContent, "视频案例 00:03:10");
  await progressPage.evaluate(() => window.__kmeLearningNavigator.start());
  await progressPage.waitForTimeout(250);
  assert.deepEqual(await progressPage.evaluate(() => window.__progressClicks), [],
    "meeting one metric and displaying the completion instructions must not advance the video");
  await progressPage.evaluate(async () => {
    document.querySelector("#playing").classList.remove("bg6__fWmBI", "text-primary");
    await window.__kmeLearningNavigator.tick("progress-transition");
  });
  await progressPage.waitForTimeout(250);
  assert.deepEqual(await progressPage.evaluate(() => window.__progressClicks), [],
    "losing the highlight during a rerender must not turn instructions into a completion");
  await progressPage.evaluate(async () => {
    const video = document.querySelector("video");
    video.currentTime = 0;
    video.paused = true;
    document.querySelector("#progress-card").innerHTML = `
      <div class="flex items-center"><p title="示例小节">当前：示例小节</p><span>已完成</span></div>
      <div class="flex items-center">已播放进度 5:11 / 5:11</div><div>该章节已完成学习</div>`;
    const playing = document.querySelector("#playing");
    playing.classList.add("bg6__fWmBI", "text-primary");
    playing.querySelector("svg").outerHTML = '<span data-icon="check">✓</span>';
    await window.__kmeLearningNavigator.tick("lesson-confirmed");
  });
  await progressPage.waitForFunction(() => window.__progressClicks.length > 0);
  assert.deepEqual(await progressPage.evaluate(() => window.__progressClicks), ["视频案例 00:03:10"]);
  await progressPage.evaluate(() => {
    const playing = document.querySelector("#playing");
    playing.classList.remove("bg6__fWmBI", "text-primary");
    const last = playing.nextElementSibling;
    last.classList.add("bg6__fWmBI", "text-primary");
    last.insertAdjacentHTML("beforeend", '<span data-icon="check">✓</span>');
    document.querySelector("#progress-card p").outerHTML = '<p title="视频案例">当前：视频案例</p>';
    document.querySelector("#progress-card").lastElementChild.previousElementSibling.textContent = "已播放进度 3:10 / 3:10";
    document.querySelector("aside").insertAdjacentHTML("beforeend", '<div class="flex items-center">学习总时长 00:06:10</div>');
  });
  await progressPage.waitForFunction(() => window.__progressClicks.length > 1, undefined, { timeout: 9000 });
  assert.deepEqual(await progressPage.evaluate(() => window.__progressClicks), ["视频案例 00:03:10", "返回"],
    "the last lesson should return at 6:10 (25 + 155 + 190 seconds), without replaying to reach 1h");
  assert.equal(await progressPage.evaluate(() => window.__kmeLearningNavigator.inspect().content.length), 3,
    "layout rows outside the progress card must not count as lessons either");
  const stoppedStatus = await progressPage.evaluate(async () => {
    await window.__kmeLearningNavigator.stop();
    const video = document.querySelector("video");
    video.dispatchEvent(new Event("play"));
    video.dispatchEvent(new Event("ended"));
    return document.querySelector("#kme-learning-navigator-status-text").textContent;
  });
  assert.equal(stoppedStatus, "已停止");
  await progressPage.close();

  // KME can remove the progress card once every video has a check mark, while
  // the project catalog still reports only two of its three courses complete.
  const checkedCourse = await context.newPage();
  await checkedCourse.goto("https://pc.kmelearning.com/jsncxyslhs/home/training/study/mock");
  await checkedCourse.evaluate(currentTarget => {
    const titles = ["基础知识", "操作示例", "进阶技巧"];
    const prefs = currentTarget === "userscript" ? window.__mockUserscriptStorage : window.__mockChromeStorage;
    prefs.running = true;
    prefs.runtime = {
      catalogUrl: location.href, currentCourseTitle: titles[2], catalogTotal: 3, catalogCompleted: 2
    };
    const lessons = Array.from({ length: 10 }, (_, i) => `教学小节${i + 1}`);
    const check = '<span data-icon="check">✓</span>';
    const app = document.querySelector("#app");
    app.innerHTML = `
      <button id="back">返回</button>
      <section class="course-wrap"><h1>${titles[2]}</h1><span>1 学时</span>
        <div class="wmy-video"><div class="prism-player"><video></video></div></div>
        <aside class="course-main-sidebar"><div class="scrollBody__Jdo84">
          ${lessons.map((title, i) => `<div class="cursor-pointer items-center ${i === 9 ? "bg6__fWmBI" : ""}">
            <span title="${title}">${title}</span> ${i === 9 ? "00:00:37" : "00:05:00"}${check}</div>`).join("")}
        </div></aside>
      </section>`;
    const video = app.querySelector("video");
    Object.defineProperties(video, {
      duration: { value: 37 }, currentTime: { value: 0, writable: true },
      paused: { value: true }, ended: { value: false }, readyState: { value: 4 }
    });
    video.play = async () => window.__mockLog.push("replay");
    app.querySelector("aside").onclick = () => window.__mockLog.push("lesson");
    app.querySelector("#back").onclick = () => {
      window.__mockLog.push("back");
      app.innerHTML = '<h1>示例培训</h1><p>「1个活动未完成」2/3</p>' +
        titles.map((title, i) => `<div class="panelContent__VcTCG" data-index="${i}">
          <span>${title} 课程</span>${i < 2 ? check : ""}</div>`).join("");
      app.querySelectorAll(".panelContent__VcTCG").forEach(row => {
        row.onclick = () => window.__mockLog.push("course:" + titles[row.dataset.index]);
      });
    };
    new MutationObserver(() => {
      if (document.title.includes("3/3")) window.__mockLog.push("premature-completion");
    }).observe(document.querySelector("title"), { childList: true, subtree: true });
  }, target);
  await injectHelper(checkedCourse);
  await checkedCourse.waitForSelector(".panelContent__VcTCG", { timeout: 8000 });
  // Outlast the click lock and trigger a fresh catalog scan before asserting.
  await checkedCourse.waitForTimeout(5100);
  await checkedCourse.evaluate(() => window.__kmeLearningNavigator.tick("catalog-still-pending"));
  await checkedCourse.waitForTimeout(250);
  const checkedState = await checkedCourse.evaluate(() => window.__kmeLearningNavigator.inspect());
  assert.deepEqual(await checkedCourse.evaluate(() => window.__mockLog), ["back"],
    "return once without replaying the final video, reopening the course or claiming 3/3");
  assert.deepEqual(checkedState.catalog.map(row => row.complete), [true, true, false]);
  assert.deepEqual(checkedState.progress, { total: 3, completed: 2, percent: 67 });
  await checkedCourse.evaluate(async () => {
    document.querySelector('[data-index="2"]').insertAdjacentHTML("beforeend", '<span data-icon="check">✓</span>');
    await window.__kmeLearningNavigator.tick("catalog-confirmed");
  });
  assert.deepEqual(await checkedCourse.evaluate(() => window.__kmeLearningNavigator.inspect().progress),
    { total: 3, completed: 3, percent: 100 }, "wait for the real catalog check before counting completion");
  await checkedCourse.close();

  function setupBackgroundPlayer({ target, backgroundPlayback, failure }) {
    const prefs = target === "userscript" ? window.__mockUserscriptStorage : window.__mockChromeStorage;
    if (backgroundPlayback !== undefined) prefs.backgroundPlayback = backgroundPlayback;
    document.body.innerHTML = `
      <div class="wmy-video"><div class="prism-player">
        <video></video><div class="prism-setting-speed">倍速</div>
        <div class="prism-speed-selector"><ul class="selector-list"><li>2x</li></ul></div>
      </div></div>
      <aside class="course-main-sidebar">
        <div class="lesson-item active">当前视频 00:05:00</div>
        <div class="lesson-item">下一节 00:03:00</div>
      </aside>`;
    window.__mediaActions = [];
    const prepareVideo = (video, next) => {
      Object.defineProperties(video, {
        duration: { value: next ? 180 : 300 }, currentTime: { value: next ? 0 : 120, writable: true },
        paused: { value: next, writable: true }, readyState: { value: 4 }, ended: { value: false }
      });
      video.pause = () => {
        window.__mediaActions.push("pause");
        video.paused = true;
        video.dispatchEvent(new Event("pause"));
      };
      video.play = async () => {
        window.__mediaActions.push("play");
        if (failure === "reject") throw new DOMException("Playback interrupted", "AbortError");
        video.paused = false;
        video.dispatchEvent(new Event("play"));
        video.dispatchEvent(new Event("playing"));
        if (failure === "repause") video.pause();
      };
    };
    prepareVideo(document.querySelector("video"), false);
    document.querySelector("li").onclick = () => {
      const video = document.querySelector("video");
      video.dataset.selectedSpeed = "2x";
      video.playbackRate = 2;
    };
    document.querySelector(".lesson-item:last-child").onclick = event => {
      window.__mediaActions.push("advance");
      document.querySelector(".lesson-item.active").classList.remove("active");
      event.currentTarget.classList.add("active");
      const next = document.createElement("video");
      prepareVideo(next, true);
      document.querySelector("video").replaceWith(next);
    };
    window.__setHidden = hidden => {
      Object.defineProperties(document, {
        hidden: { configurable: true, value: hidden },
        visibilityState: { configurable: true, value: hidden ? "hidden" : "visible" }
      });
      document.dispatchEvent(new Event("visibilitychange"));
    };
  }

  async function openBackgroundPage(options = {}) {
    const page = await context.newPage();
    await page.goto("https://pc.kmelearning.com/jsncxyslhs/home/training/study/mock");
    await page.evaluate(setupBackgroundPlayer, { target, ...options });
    await injectHelper(page);
    await page.waitForSelector("#kme-learning-navigator");
    await page.evaluate(() => window.__kmeLearningNavigator.start());
    await page.waitForFunction(() => document.querySelector("video").playbackRate === 2);
    return page;
  }

  // With background playback off, wait for visibility, not keyboard focus.
  const backgroundPage = await openBackgroundPage({ backgroundPlayback: false });
  await backgroundPage.evaluate(async () => {
    window.dispatchEvent(new Event("blur"));
    await window.__kmeLearningNavigator.tick("blur-only");
    window.__setHidden(true);
    await window.__kmeLearningNavigator.tick("still-playing");
  });
  assert.deepEqual(await backgroundPage.evaluate(() => window.__mediaActions), [],
    "a blur or visibility change alone must not pause a playing video");
  await backgroundPage.evaluate(async () => {
    document.querySelector("video").pause();
    await window.__kmeLearningNavigator.tick("hidden-pause");
    await window.__kmeLearningNavigator.tick("hidden-retry");
  });
  const mediaStatus = backgroundPage.locator("#kme-learning-navigator-status-text");
  await backgroundPage.waitForFunction(() => document.title.includes("已暂停"), undefined, { timeout: 1500 });
  assert.match(await mediaStatus.textContent(), /已暂停/);
  assert.deepEqual(await backgroundPage.evaluate(() => window.__mediaActions), ["pause"]);
  assert.equal(await backgroundPage.locator("video").evaluate(v => v.playbackRate), 2);
  await backgroundPage.evaluate(() => {
    window.__setHidden(false);
    window.dispatchEvent(new Event("focus"));
  });
  await backgroundPage.waitForFunction(() => !document.querySelector("video").paused, undefined, { timeout: 1500 });
  await backgroundPage.evaluate(() => window.__kmeLearningNavigator.tick("resumed"));
  assert.doesNotMatch(await backgroundPage.title(), /已暂停/);
  assert.deepEqual(await backgroundPage.locator("video").evaluate(v => [v.currentTime, v.playbackRate]), [120, 2]);
  await backgroundPage.evaluate(async () => {
    window.__setHidden(true);
    document.querySelector("video").pause();
    await window.__kmeLearningNavigator.stop();
    window.__setHidden(false);
    window.dispatchEvent(new Event("focus"));
    await window.__kmeLearningNavigator.tick("stopped");
  });
  assert.equal(await mediaStatus.textContent(), "已停止");
  assert.deepEqual(await backgroundPage.evaluate(() => window.__mediaActions), ["pause", "play", "pause"],
    "resume exactly once on return and never after an explicit stop");
  await backgroundPage.close();

  // By default the completion mark advances the lesson even when KME has
  // reset the player to zero and cleared its ended flag.
  const hiddenCourse = await openBackgroundPage();
  await hiddenCourse.evaluate(async () => {
    window.__setHidden(true);
    const video = document.querySelector("video");
    video.currentTime = 0;
    video.paused = true;
    video.dispatchEvent(new Event("ended"));
    document.querySelector(".lesson-item.active").insertAdjacentHTML("beforeend", '<span data-icon="check">✓</span>');
    await window.__kmeLearningNavigator.tick("hidden-completed");
  });
  await hiddenCourse.waitForFunction(() => {
    const video = document.querySelector("video");
    return document.hidden && video.duration === 180 && !video.paused &&
      video.dataset.selectedSpeed === "2x" && video.playbackRate === 2;
  }, undefined, { timeout: 9000 });
  await hiddenCourse.evaluate(() => window.__kmeLearningNavigator.tick("hidden-next"));
  assert.deepEqual(await hiddenCourse.evaluate(() => window.__mediaActions), ["advance", "play"],
    "the completed lesson must not replay, and its replacement must start exactly once");
  await hiddenCourse.close();

  // A player may reject play() or immediately pause after resolving it.
  await Promise.all(["reject", "repause"].map(async failure => {
    const page = await openBackgroundPage({ backgroundPlayback: true, failure });
    await page.evaluate(async () => {
      window.__setHidden(true);
      document.querySelector("video").pause();
      await window.__kmeLearningNavigator.tick("background-blocked");
    });
    const playCount = () => page.evaluate(() => window.__mediaActions.filter(action => action === "play").length);
    await page.waitForTimeout(5100);
    const attempts = await playCount();
    assert.ok(attempts >= 1 && attempts <= 2, `${failure}: unexpected background play attempts: ${attempts}`);
    await page.evaluate(async () => {
      await window.__kmeLearningNavigator.stop();
      document.querySelector("video").dispatchEvent(new Event("pause"));
      await window.__kmeLearningNavigator.tick("background-stopped");
    });
    await page.waitForTimeout(2100);
    assert.equal(await playCount(), attempts, `${failure}: stopping must cancel retries`);
    await page.close();
  }));

  // KME reuses the video node, but builds its speed choices only when settings opens.
  const speedPage = await context.newPage();
  await speedPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/training/study/mock");
  await speedPage.evaluate(() => {
    document.body.innerHTML = `
      <section class="course-wrap">
        <div class="wmy-video"><div class="prism-player">
          <video></video>
          <button class="prism-setting-btn">设置</button>
          <div class="prism-setting-list" style="display:none">
            <div class="prism-setting-item prism-setting-speed">倍速</div>
          </div>
          <div class="prism-speed-selector" style="display:none"><ul class="selector-list"></ul></div>
        </div></div>
        <aside class="course-main-sidebar"><div class="scrollBody__Jdo84"></div></aside>
      </section>`;
    const video = document.querySelector("video");
    Object.defineProperties(video, {
      duration: { value: 311 }, currentTime: { value: 90 }, paused: { value: false }
    });
    const settings = document.querySelector(".prism-setting-list");
    const selector = document.querySelector(".prism-speed-selector");
    let options = selector.querySelector("ul");
    const button = document.querySelector(".prism-setting-btn");
    const close = () => { settings.style.display = selector.style.display = "none"; };
    settings.querySelector(".prism-setting-speed").onclick = () => {
      settings.style.display = "none";
      selector.style.display = "block";
    };
    selector.onclick = event => {
      const option = event.target.closest("li");
      window.__speedClicks.push(option.textContent);
      if (option.getAttribute("aria-disabled") === "true") return;
      video.playbackRate = parseFloat(option.textContent);
      options.querySelector(".current").classList.remove("current");
      option.classList.add("current");
      close();
    };
    window.__changeSpeedLesson = mode => {
      window.__speedClicks = [];
      document.querySelector(".wmy-video").classList.toggle("wmy-video-speed-hidden", mode === "hidden");
      const title = "小节 " + mode;
      document.querySelector(".scrollBody__Jdo84").innerHTML = (mode === "legacy" ? "" : `
        <div>
          <div class="flex items-center"><p title="${title}">当前：<span>${title}</span></p><span>学习中</span></div>
          <div class="flex items-center">已观看时长 0:45 / ${mode === "full" ? "5:11" : "2:35"}</div>
          <div class="flex items-center">已播放进度 1:30 / 5:11</div>
          <div>需满足以上条件，方可标记为已完成</div>
        </div>`) + `<div class="cursor-pointer bg6__fWmBI"><span title="${title}">${title}</span> 00:05:11</div>`;
      options.replaceChildren();
      if (mode === "lazy") options.remove();
      if (mode === "no-menu") [button, settings, selector].forEach(el => el.remove());
      else if (!button.isConnected) video.after(button, settings, selector);
      button.onclick = () => {
        if (settings.style.display !== "none" || selector.style.display !== "none") return close();
        settings.style.display = "block";
        if (!options.isConnected) {
          selector.innerHTML = '<ul class="selector-list"></ul>';
          options = selector.querySelector("ul");
        }
        options.innerHTML = `<li class="current"><span>1x</span></li>
          <li ${mode === "disabled" ? 'aria-disabled="true"' : ""}><span>${mode === "limited" ? "1.5x" : "2x"}</span></li>`;
      };
    };
    window.__changeSpeedLesson("half");
  });
  await injectHelper(speedPage);
  await speedPage.waitForSelector("#kme-learning-navigator");
  await speedPage.evaluate(() => window.__kmeLearningNavigator.start());
  assert.equal(await speedPage.locator("video").evaluate(video => Object.hasOwn(video, "pause")), true,
    "the primary video should have background playback enabled during automation");
  for (const mode of ["half", "limited", "disabled", "hidden", "lazy", "full", "no-menu", "legacy"]) {
    if (mode !== "half") await speedPage.evaluate(async mode => {
      window.__changeSpeedLesson(mode);
      await window.__kmeLearningNavigator.tick("speed-change");
    }, mode);
    const expected = ["half", "lazy", "legacy"].includes(mode) ? 2 : 1;
    await speedPage.waitForFunction(rate => document.querySelector("video").playbackRate === rate,
      expected, { timeout: 4000 });
    const clicks = await speedPage.evaluate(() => window.__speedClicks);
    assert.deepEqual(clicks.filter(label => label !== "1x"), expected === 2 ? ["2x"] : [], mode);
    assert.equal(await speedPage.locator(".prism-setting-list:visible, .prism-speed-selector:visible").count(), 0, mode);
    assert.equal(await speedPage.locator(".wmy-video-speed-hidden").count(), mode === "hidden" ? 1 : 0, mode);
    if (mode === "half") {
      for (const part of ["status-text", "summary"]) {
        assert.match(await speedPage.locator("#kme-learning-navigator-" + part).textContent(), /2[x×]/i);
      }
    }
    if (mode === "full") {
      await speedPage.evaluate(async () => {
        document.querySelector(".scrollBody__Jdo84").firstElementChild.remove();
        await window.__kmeLearningNavigator.tick("missing-card");
      });
      assert.equal(await speedPage.locator("video").evaluate(video => video.playbackRate), 1,
        "losing the card must not lift this lesson's full-time requirement");
    }
  }
  await speedPage.evaluate(async () => {
    document.querySelector(".bg6__fWmBI").insertAdjacentHTML("beforeend", '<span data-icon="check">✓</span>');
    document.querySelector("aside").insertAdjacentHTML("beforeend", "<p>学习总时长 00:00:45</p>");
    await window.__kmeLearningNavigator.tick("speed-supplement");
  });
  await speedPage.waitForFunction(() => document.querySelector("#kme-learning-navigator-status-text")
    .textContent.includes("课程总时长不足"), undefined, { timeout: 4000 });
  await speedPage.waitForTimeout(1100);
  assert.equal(await speedPage.locator("video").evaluate(video => video.playbackRate), 1,
    "the speed timer must keep catch-up playback at 1x even with an available 2x option");
  await speedPage.evaluate(async () => {
    await window.__kmeLearningNavigator.stop();
    document.querySelector("video").playbackRate = 1.5;
  });
  await speedPage.waitForTimeout(1100);
  assert.equal(await speedPage.locator("video").evaluate(video => Object.hasOwn(video, "pause")), false,
    "stopping automation should restore the original pause method");
  assert.equal(await speedPage.locator("video").evaluate(video => video.playbackRate), 1.5,
    "stopped automation must leave manual playback speed alone");
  await speedPage.close();

  // Course totals from other lessons must neither mask a shortfall nor force
  // another replay when the two per-lesson requirements are already met.
  for (const short of [true, false]) {
    const ended = await context.newPage();
    await ended.goto("https://pc.kmelearning.com/jsncxyslhs/home/training/study/mock");
    await ended.evaluate(({ short, target }) => {
      const prefs = target === "userscript" ? window.__mockUserscriptStorage : window.__mockChromeStorage;
      prefs.completionConfirmWaitMs = 50;
      document.body.innerHTML = `
        <video></video><aside class="course-main-sidebar">
          <div><div><p title="示例小节">当前：示例小节</p><span>学习中</span></div>
            <div>已观看时长 ${short ? "2:29" : "2:35"} / 2:35</div><div>已播放进度 5:11 / 5:11</div></div>
          <div class="lesson-item active">示例小节 00:05:11</div><div class="lesson-item">后续小节 00:03:00</div>
          <p>学习总时长 ${short ? "00:24:00" : "00:02:35"}</p></aside>`;
      const video = document.querySelector("video");
      Object.defineProperties(video, {
        duration: { value: 311 }, currentTime: { value: 311, writable: true },
        ended: { get: () => video.currentTime === 311 }
      });
      window.__endActions = [];
      video.play = async () => window.__endActions.push(video.playbackRate);
      document.querySelector("aside").onclick = () => window.__endActions.push("advance");
    }, { short, target });
    await injectHelper(ended);
    await ended.waitForSelector("#kme-learning-navigator");
    await ended.evaluate(() => window.__kmeLearningNavigator.start());
    await ended.waitForFunction(() => /已按 1x 重播|均已达标/.test(
      document.querySelector("#kme-learning-navigator-status-text").textContent
    ), undefined, { timeout: 3000 });
    assert.deepEqual(await ended.evaluate(() => window.__endActions), short ? [1] : []);
    await ended.close();
  }

  // A loading page must not let the platform-control scanner click the helper itself.
  const loadingPage = await context.newPage();
  await loadingPage.goto("https://pc.kmelearning.com/loading");
  await loadingPage.evaluate(() => {
    document.body.replaceChildren();
    history.replaceState({}, "", "/loading");
  });
  await injectHelper(loadingPage);
  await loadingPage.waitForSelector("#kme-learning-navigator");
  await loadingPage.locator(".kme-learning-navigator-logo-toggle").click();
  await loadingPage.evaluate(() => {
    window.__reviewClicks = 0;
    const button = document.createElement("button");
    button.textContent = "开始检查";
    button.onclick = () => { window.__reviewClicks += 1; };
    document.querySelector(".kme-learning-navigator-face-front").append(button);
  });
  await loadingPage.evaluate(() => window.__kmeLearningNavigator.start());
  await loadingPage.waitForTimeout(300);
  assert.equal(await loadingPage.evaluate(() => window.__kmeLearningNavigator.inspect().running), true,
    "platform scanning must ignore the helper's stop/start controls");
  assert.equal(await loadingPage.evaluate(() => window.__reviewClicks), 0);
  await loadingPage.evaluate(async () => {
    const button = document.createElement("button");
    button.textContent = "进入学习";
    button.onclick = () => { window.__reviewClicks += 1; };
    document.body.append(button);
    await window.__kmeLearningNavigator.tick("review");
    await window.__kmeLearningNavigator.stop();
  });
  await loadingPage.waitForTimeout(250);
  assert.equal(await loadingPage.evaluate(() => window.__reviewClicks), 0, "stopping must cancel a queued platform click");
  await loadingPage.close();

  const reviewPage = await context.newPage();
  await reviewPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/quiz-ai-review");
  await reviewPage.evaluate((currentTarget) => {
    const settings = {
      aiQuizEnabled: true, aiQuizAutoSubmit: false, skipQuestions: false,
      aiEndpoint: "https://mock-ai.example/v1/chat/completions", aiModel: "mock", aiRetryCount: 0
    };
    Object.assign(currentTarget === "userscript" ? window.__mockUserscriptStorage : window.__mockChromeStorage, settings);
    window.__mockAiResponse = JSON.stringify({ answers: [
      { question: 1, selected: ["B"], confidence: 0.9 },
      { question: 2, selected: ["A", "Z"], confidence: 0.9 },
      { question: 3, selected: ["A"], confidence: 0.9 }
    ] });
  }, target);
  await injectHelper(reviewPage);
  await reviewPage.waitForSelector("#kme-learning-navigator-quiz", { state: "visible" });
  assert.equal(await reviewPage.locator(".kme-learning-navigator-face-back").evaluate(el => el.inert), true);
  await reviewPage.locator(".kme-learning-navigator-settings").click();
  assert.equal(await reviewPage.locator(".kme-learning-navigator-face-front").evaluate(el => el.inert), true);
  assert.equal(await reviewPage.evaluate(() => document.activeElement?.textContent), "完成");
  await reviewPage.waitForTimeout(650);
  await reviewPage.setViewportSize({ width: 375, height: 420 });
  await reviewPage.waitForFunction(() => {
    const rect = document.querySelector(".kme-learning-navigator-panel").getBoundingClientRect();
    return rect.top >= 0 && rect.left >= 0 && rect.bottom <= innerHeight && rect.right <= innerWidth;
  });
  fs.mkdirSync(path.join(sourceExtensionPath, "dist"), { recursive: true });
  await reviewPage.screenshot({ path: path.join(sourceExtensionPath, "dist", `review-settings-${target}.png`) });
  await reviewPage.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await reviewPage.screenshot({ path: path.join(sourceExtensionPath, "dist", `review-settings-dark-${target}.png`) });
  await reviewPage.keyboard.press("Escape");
  await reviewPage.waitForFunction(() => !document.querySelector("#kme-learning-navigator").classList.contains("flipped"));
  assert.equal(await reviewPage.evaluate(() => document.activeElement?.getAttribute("aria-label")), "打开设置");
  await reviewPage.setViewportSize({ width: 1280, height: 720 });
  await reviewPage.locator("#kme-learning-navigator-quiz-analyze").click();
  await reviewPage.waitForFunction(() => !window.__kmeLearningNavigator.inspect().quiz.busy);
  assert.equal(await reviewPage.evaluate(() => window.__kmeLearningNavigator.inspect().quiz.answers[1]?.valid), false,
    "an answer containing an unknown option must be invalid in full");
  await reviewPage.close();

  for (const stopDelay of [0, 3200]) {
    const stoppedQuizPage = await context.newPage();
    await stoppedQuizPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/quiz-ai-stop");
    await stoppedQuizPage.evaluate((currentTarget) => {
      window.__mockQuizConfirmDelayMs = 3500;
      const settings = {
        aiQuizEnabled: true, aiQuizAutoSubmit: true, skipQuestions: false,
        aiEndpoint: "https://mock-ai.example/v1/chat/completions", aiModel: "mock"
      };
      Object.assign(currentTarget === "userscript" ? window.__mockUserscriptStorage : window.__mockChromeStorage, settings);
    }, target);
    await injectHelper(stoppedQuizPage);
    await stoppedQuizPage.waitForSelector(".kme-learning-navigator-primary", { state: "visible" });
    await stoppedQuizPage.locator(".kme-learning-navigator-primary").click();
    await stoppedQuizPage.waitForFunction(() => window.__mockQuizSubmitCount === 1);
    await stoppedQuizPage.waitForTimeout(stopDelay);
    await stoppedQuizPage.evaluate(() => window.__kmeLearningNavigator.stop());
    await stoppedQuizPage.waitForTimeout(4300);
    assert.deepEqual(await stoppedQuizPage.evaluate(() => ({
      confirmations: window.__mockQuizConfirmCount, next: window.__mockNextLessonCount,
      running: window.__kmeLearningNavigator.inspect().running,
      status: document.querySelector("#kme-learning-navigator-status-text").textContent
    })), { confirmations: 0, next: 0, running: false, status: "已停止" });
    await stoppedQuizPage.close();
  }

  const homePage = context.pages()[0] || await context.newPage();
  await homePage.goto("https://pc.kmelearning.com/jsncxyslhs/home/index");
  await injectHelper(homePage);
  await homePage.waitForSelector("#kme-learning-navigator", { timeout: 10000 });
  await homePage.waitForSelector(".kme-learning-navigator-panel", { state: "visible", timeout: 5000 });

  const homeInitial = await homePage.evaluate(() => ({
    panel: document.querySelector("#kme-learning-navigator")?.innerText || "",
    taskButtons: document.querySelectorAll(".kme-learning-navigator-task-item").length,
    inspect: window.__kmeLearningNavigator?.inspect?.()
  }));
  if (!homeInitial.panel.includes("待学项目 1") || homeInitial.taskButtons !== 1) {
    throw new Error(`home task detection failed: ${JSON.stringify(homeInitial)}`);
  }
  if (homeInitial.inspect?.homeTasks?.length !== 2 || homeInitial.inspect.homeTasks.filter((task) => task.complete).length !== 1) {
    throw new Error(`home task completion filter failed: ${JSON.stringify(homeInitial.inspect?.homeTasks)}`);
  }

  await homePage.locator(".kme-learning-navigator-task-item").click();
  await homePage.waitForSelector(".kme-learning-navigator-task-confirmation", { state: "visible", timeout: 5000 });
  const beforeConfirmation = await homePage.evaluate(() => ({
    log: window.__mockTaskLog,
    running: window.__kmeLearningNavigator?.inspect?.()?.running,
    confirmation: document.querySelector(".kme-learning-navigator-task-confirmation")?.innerText || ""
  }));
  if (beforeConfirmation.log.length || beforeConfirmation.running || !beforeConfirmation.confirmation.includes("确认开始")) {
    throw new Error(`task confirmation guard failed: ${JSON.stringify(beforeConfirmation)}`);
  }

  await homePage.locator(".kme-learning-navigator-task-cancel").click();
  await homePage.waitForSelector(".kme-learning-navigator-task-confirmation", { state: "hidden", timeout: 5000 });
  await homePage.locator(".kme-learning-navigator-task-item").click();
  await homePage.waitForSelector(".kme-learning-navigator-task-confirmation", { state: "visible", timeout: 5000 });
  await homePage.keyboard.press("Escape");
  await homePage.waitForSelector(".kme-learning-navigator-task-confirmation", { state: "hidden", timeout: 5000 });
  await homePage.locator(".kme-learning-navigator-task-item").click();
  await homePage.locator(".kme-learning-navigator-task-confirm").click();
  await homePage.waitForFunction(() => window.__mockTaskLog.includes("task:2026年党员线上学习课程（必修）"), undefined, { timeout: 5000 });
  await homePage.waitForFunction(() => window.__mockTaskLog.includes("enter:task"), undefined, { timeout: 12000 });
  await homePage.waitForFunction(() => window.__mockTaskLog.includes("course:任务课程一"), undefined, { timeout: 12000 });
  const homeFinal = await homePage.evaluate(() => ({
    log: window.__mockTaskLog,
    url: location.href,
    text: document.body.innerText
  }));
  if (!homeFinal.text.includes("课程内容：任务课程一")) {
    throw new Error(`task auto navigation failed: ${JSON.stringify(homeFinal)}`);
  }

  const recognitionPage = await context.newPage();
  await recognitionPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/training/study/recognition");
  await recognitionPage.locator(".panelContent__VcTCG").filter({ hasText: "网络安全意识专题培训" }).click();
  await recognitionPage.waitForFunction(() => document.body.innerText.includes("课程内容：网络安全意识专题培训"), undefined, { timeout: 5000 });
  await injectHelper(recognitionPage);
  await recognitionPage.waitForSelector("#kme-learning-navigator", { timeout: 10000 });
  await recognitionPage.evaluate(() => {
    const aiQuizToggle = document.querySelector("[data-kme-learning-navigator-setting='aiQuizEnabled']");
    aiQuizToggle.checked = true;
    aiQuizToggle.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await recognitionPage.waitForFunction(() => (
    window.__kmeLearningNavigator?.inspect?.()?.nextContent?.includes("《树立和践行正确政绩观》（下）测试题")
  ), undefined, { timeout: 5000 });
  const recognitionState = await recognitionPage.evaluate(() => window.__kmeLearningNavigator?.inspect?.());
  const realNamedQuiz = recognitionState?.content?.find((item) => item.text.includes("《树立和践行正确政绩观》（下）测试题"));
  if (!realNamedQuiz?.question || realNamedQuiz.complete || !recognitionState.nextContent.includes("测试题")) {
    throw new Error(`real named quiz detection failed: ${JSON.stringify(recognitionState)}`);
  }
  await recognitionPage.close();

  const page = await context.newPage();
  await page.goto("https://pc.kmelearning.com/jsncxyslhs/home/training/study/mock");
  await injectHelper(page);
  try {
    await page.waitForSelector("#kme-learning-navigator", { timeout: 10000 });
  } catch (error) {
    const diagnostics = await page.evaluate(() => ({
      title: document.title,
      url: location.href,
      body: document.body.innerText.slice(0, 500),
      helperPanel: Boolean(document.querySelector("#kme-learning-navigator"))
    }));
    const workers = [];
    throw new Error(`helper panel did not load: ${JSON.stringify({ diagnostics, workers })}`);
  }

  const initial = await page.evaluate(() => ({
    panel: document.querySelector("#kme-learning-navigator")?.innerText || "",
    catalog: [...document.querySelectorAll(".panelContent__VcTCG")].map((row) => row.innerText)
  }));
  if (!initial.panel.includes("学习助手") || initial.catalog.length !== 3) {
    throw new Error(`catalog detection failed: ${JSON.stringify(initial)}`);
  }
  if (!initial.panel.includes("课程进度 1/3")) {
    throw new Error(`initial progress failed: ${JSON.stringify(initial.panel)}`);
  }

  await page.locator(".kme-learning-navigator-minimize").click();
  await page.waitForSelector(".kme-learning-navigator-panel", { state: "hidden", timeout: 5000 });
  await page.waitForSelector(".kme-learning-navigator-logo-toggle", { state: "visible", timeout: 5000 });
  if (target === "userscript") {
    const assets = await page.evaluate(() => {
      const icon = document.querySelector(".kme-learning-navigator-logo-toggle img");
      return {
        styleInjected: Boolean(document.querySelector("style[data-kme-userscript]")),
        iconUrl: icon?.src || "",
        iconLoaded: Boolean(icon?.complete && icon.naturalWidth > 0)
      };
    });
    if (!assets.styleInjected || !assets.iconUrl.startsWith("data:image/svg+xml") || !assets.iconLoaded) {
      throw new Error(`userscript assets failed: ${JSON.stringify(assets)}`);
    }
  }
  // Restore is click-only now (hover no longer pops the panel open).
  await page.locator(".kme-learning-navigator-logo-toggle").click();
  await page.waitForSelector(".kme-learning-navigator-panel", { state: "visible", timeout: 5000 });

  await page.locator(".kme-learning-navigator-primary").click();
  await page.waitForFunction((currentTarget) => (
    currentTarget === "userscript"
      ? window.__mockUserscriptStorage.running === true
      : window.__mockChromeStorage.running === true
  ), target, { timeout: 5000 });
  await page.waitForFunction(() => document.body.innerText.includes("课程内容：网络安全意识专题培训"), undefined, { timeout: 10000 });
  // The tab title mirrors the running state, so the user can watch progress on the tab strip.
  await page.waitForFunction(() => document.title.startsWith("【自动学习中"), undefined, { timeout: 5000 });
  await page.waitForFunction(() => document.body.innerText.includes("课程内容：电子邮件安全"), undefined, { timeout: 20000 });

  // Auto-learning is now on a course player page (/home/course/...), which is not the
  // directory, so the panel must have auto-minimized. Read progress from the debug API,
  // which does not depend on the panel being visible.
  await page.waitForSelector(".kme-learning-navigator-panel", { state: "hidden", timeout: 5000 });
  const finalState = await page.evaluate(() => ({
    log: window.__mockLog,
    text: document.body.innerText,
    progress: window.__kmeLearningNavigator?.inspect?.()?.progress || null
  }));

  if (!finalState.log.includes("course:网络安全意识专题培训")) {
    throw new Error(`wrong first target: ${JSON.stringify(finalState.log)}`);
  }
  if (!finalState.log.includes("lesson:文档一")) {
    throw new Error(`question skip / next lesson failed: ${JSON.stringify(finalState.log)}`);
  }
  if (!finalState.log.includes("back:网络安全意识专题培训")) {
    throw new Error(`return to catalog failed: ${JSON.stringify(finalState.log)}`);
  }
  if (!finalState.text.includes("课程内容：电子邮件安全")) {
    throw new Error(`next catalog course failed: ${finalState.text}`);
  }
  if (!finalState.progress || finalState.progress.completed !== 2 || finalState.progress.total !== 3) {
    throw new Error(`final progress failed: ${JSON.stringify(finalState.progress)}`);
  }

  // With 2 of 3 courses complete, the tab title should carry the live progress label
  // prefixed onto the page's own title.
  await page.waitForFunction(() => document.title.includes("2/3"), undefined, { timeout: 5000 });
  const finalTitle = await page.evaluate(() => document.title);
  if (!finalTitle.startsWith("【自动学习中 2/3·67%】") || !finalTitle.includes("江苏农商联合银行")) {
    throw new Error(`tab title progress failed: ${finalTitle}`);
  }

  const timePage = await context.newPage();
  await timePage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/time-short");
  await injectHelper(timePage);
  await timePage.waitForSelector("#kme-learning-navigator", { timeout: 10000 });
  // A course player page is not the directory, so the panel starts minimized; restore it
  // before driving the controls.
  await timePage.waitForSelector(".kme-learning-navigator-panel", { state: "hidden", timeout: 5000 });
  // Restore is click-only now (hover no longer pops the panel open).
  await timePage.locator(".kme-learning-navigator-logo-toggle").click();
  await timePage.waitForSelector(".kme-learning-navigator-panel", { state: "visible", timeout: 5000 });
  await timePage.locator(".kme-learning-navigator-primary").click();
  await timePage.waitForFunction(() => window.__mockReplayCount > 0, undefined, { timeout: 10000 });
  const timeState = await timePage.evaluate(() => ({
    replayCount: window.__mockReplayCount,
    backCount: window.__mockBackCount,
    recordRefreshCount: window.__mockRecordRefreshCount,
    currentTime: window.__mockCurrentTime,
    status: document.querySelector("#kme-learning-navigator-status")?.innerText || "",
    summary: document.querySelector("#kme-learning-navigator-summary")?.innerText || "",
    inspect: window.__kmeLearningNavigator?.inspect?.()
  }));
  if (timeState.backCount !== 0) {
    throw new Error(`time-short course returned too early: ${JSON.stringify(timeState)}`);
  }
  if (timeState.currentTime !== 0 || !timeState.status.includes("课程总时长不足")) {
    throw new Error(`time-short replay failed: ${JSON.stringify(timeState)}`);
  }
  if (timeState.inspect?.timeRequirement?.requiredSeconds !== 3600) {
    throw new Error(`time requirement parse failed: ${JSON.stringify(timeState)}`);
  }
  if (timeState.recordRefreshCount < 1 || timeState.inspect?.timeRequirement?.learnedSeconds !== 1943) {
    throw new Error(`stale course record refresh failed: ${JSON.stringify(timeState)}`);
  }

  // KME can save a full video's watch time before its directory checkmark appears. Once
  // the server-side course record already covers the real directory duration, the helper
  // must advance to the quiz without rewinding the finished video to zero.
  const endedRecordedPage = await context.newPage();
  await endedRecordedPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/ended-recorded");
  await endedRecordedPage.evaluate((currentTarget) => {
    const settings = {
      running: false,
      nextDelayMs: 50,
      completionConfirmWaitMs: 100
    };
    if (currentTarget === "userscript") Object.assign(window.__mockUserscriptStorage, settings);
    else Object.assign(window.__mockChromeStorage, settings);
  }, target);
  await injectHelper(endedRecordedPage);
  await endedRecordedPage.waitForSelector("#kme-learning-navigator", { timeout: 10000 });
  await endedRecordedPage.evaluate(() => window.__kmeLearningNavigator.start());
  try {
    await endedRecordedPage.waitForFunction(() => (
      window.__mockEndedRecordedQuizClickCount > 0 || window.__mockEndedRecordedReplayCount > 0
    ), undefined, { timeout: 10000 });
  } catch {
    const diagnostics = await endedRecordedPage.evaluate(() => ({
      replayCount: window.__mockEndedRecordedReplayCount,
      quizClickCount: window.__mockEndedRecordedQuizClickCount,
      recordRefreshCount: window.__mockEndedRecordedRefreshCount,
      currentTime: window.__mockEndedRecordedCurrentTime,
      status: document.querySelector("#kme-learning-navigator-status")?.innerText || "",
      body: document.body.innerText,
      inspect: window.__kmeLearningNavigator?.inspect?.()
    }));
    throw new Error(`ended video record confirmation timed out: ${JSON.stringify(diagnostics)}`);
  }
  const endedRecordedState = await endedRecordedPage.evaluate(() => ({
    replayCount: window.__mockEndedRecordedReplayCount,
    quizClickCount: window.__mockEndedRecordedQuizClickCount,
    recordRefreshCount: window.__mockEndedRecordedRefreshCount,
    currentTime: window.__mockEndedRecordedCurrentTime,
    status: document.querySelector("#kme-learning-navigator-status")?.innerText || "",
    inspect: window.__kmeLearningNavigator?.inspect?.()
  }));
  if (endedRecordedState.replayCount !== 0 ||
      endedRecordedState.quizClickCount !== 1 ||
      endedRecordedState.recordRefreshCount < 1 ||
      endedRecordedState.currentTime !== 2886 ||
      endedRecordedState.inspect?.timeRequirement?.requiredSeconds !== 2886 ||
      endedRecordedState.inspect?.timeRequirement?.learnedSeconds !== 4909) {
    throw new Error(`ended video record confirmation failed: ${JSON.stringify(endedRecordedState)}`);
  }

  // A KME player can be torn down while its play() Promise is still pending. The old video
  // must not keep the global tick busy forever; once the quiz DOM replaces it, automatic
  // answering should close the notice, call the model, submit once and continue once.
  const stalledPlaybackPage = await context.newPage();
  await stalledPlaybackPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/stalled-playback");
  await stalledPlaybackPage.evaluate((currentTarget) => {
    const settings = {
      running: false,
      aiQuizEnabled: true,
      aiQuizAutoSubmit: true,
      skipQuestions: false,
      aiEndpoint: "https://mock-ai.example/v1/chat/completions",
      aiModel: "mock-answer-model",
      aiRememberApiKey: true,
      aiApiKey: "test-only-key",
      nextDelayMs: 50,
      completionConfirmWaitMs: 50
    };
    if (currentTarget === "userscript") Object.assign(window.__mockUserscriptStorage, settings);
    else Object.assign(window.__mockChromeStorage, settings);
  }, target);
  await injectHelper(stalledPlaybackPage);
  await stalledPlaybackPage.waitForSelector("#kme-learning-navigator", { timeout: 10000 });
  await stalledPlaybackPage.evaluate(() => window.__kmeLearningNavigator.start());
  await stalledPlaybackPage.waitForFunction(() => window.__mockStalledPlayCount === 1, undefined, { timeout: 5000 });
  await stalledPlaybackPage.evaluate(() => window.__renderQuizAfterStalledPlayback());
  try {
    await stalledPlaybackPage.waitForFunction(() => window.__mockNextLessonCount === 1, undefined, { timeout: 10000 });
  } catch {
    const diagnostics = await stalledPlaybackPage.evaluate(() => ({
      stalledPlayCount: window.__mockStalledPlayCount,
      requests: window.__mockModelRequests.length,
      noticeCloseCount: window.__mockQuizNoticeCloseCount,
      submitCount: window.__mockQuizSubmitCount,
      confirmCount: window.__mockQuizConfirmCount,
      nextLessonCount: window.__mockNextLessonCount,
      status: document.querySelector("#kme-learning-navigator-status")?.innerText || "",
      panel: document.querySelector("#kme-learning-navigator")?.innerText || "",
      body: document.body.innerText,
      inspect: window.__kmeLearningNavigator.inspect()
    }));
    throw new Error(`stalled playback recovery timed out: ${JSON.stringify(diagnostics)}`);
  }
  const stalledPlaybackRecovery = await stalledPlaybackPage.evaluate(() => ({
    stalledPlayCount: window.__mockStalledPlayCount,
    requests: window.__mockModelRequests.length,
    noticeCloseCount: window.__mockQuizNoticeCloseCount,
    submitCount: window.__mockQuizSubmitCount,
    confirmCount: window.__mockQuizConfirmCount,
    nextLessonCount: window.__mockNextLessonCount,
    inspect: window.__kmeLearningNavigator.inspect()
  }));
  if (stalledPlaybackRecovery.stalledPlayCount !== 1 ||
      stalledPlaybackRecovery.requests !== 1 ||
      stalledPlaybackRecovery.noticeCloseCount !== 1 ||
      stalledPlaybackRecovery.submitCount !== 1 ||
      stalledPlaybackRecovery.confirmCount !== 1 ||
      stalledPlaybackRecovery.nextLessonCount !== 1 ||
      stalledPlaybackRecovery.inspect?.quiz?.phase !== "completed" ||
      stalledPlaybackRecovery.inspect?.running !== true) {
    throw new Error(`stalled playback recovery failed: ${JSON.stringify(stalledPlaybackRecovery)}`);
  }

  // KME's real passed-result view removes the question controls. A passed quiz at the end
  // of the directory must still finish the course. Wrapping around to an earlier, visually
  // unmarked video reopens it, shows the KME course reminder and sends the automation back
  // to the already-passed result page.
  const finalPassedQuizPage = await context.newPage();
  await finalPassedQuizPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/training/study/final-passed-result");
  await finalPassedQuizPage.evaluate((currentTarget) => {
    const settings = {
      running: false,
      aiQuizEnabled: true,
      aiQuizAutoSubmit: true,
      skipQuestions: false,
      enforceCourseTotalTime: true
    };
    if (currentTarget === "userscript") Object.assign(window.__mockUserscriptStorage, settings);
    else Object.assign(window.__mockChromeStorage, settings);
  }, target);
  await injectHelper(finalPassedQuizPage);
  await finalPassedQuizPage.waitForSelector("#kme-learning-navigator", { timeout: 10000 });
  const finalQuizInitial = await finalPassedQuizPage.evaluate(() => window.__kmeLearningNavigator.inspect());
  if (finalQuizInitial.pageLooksQuestion) {
    throw new Error(`final passed result unexpectedly looked like a question page: ${JSON.stringify(finalQuizInitial)}`);
  }
  await finalPassedQuizPage.locator(".kme-learning-navigator-primary").click();
  await finalPassedQuizPage.waitForFunction(() => window.__mockFinalQuizBackCount === 1, undefined, { timeout: 10000 });
  await finalPassedQuizPage.waitForTimeout(600);
  const finalQuizReturn = await finalPassedQuizPage.evaluate(() => ({
    backCount: window.__mockFinalQuizBackCount,
    previousVideoClickCount: window.__mockPreviousVideoClickCount,
    reminderVisible: Boolean(document.getElementById("course-reminder")?.getClientRects().length),
    returned: Boolean(document.getElementById("returned-course-list")?.getClientRects().length),
    inspect: window.__kmeLearningNavigator.inspect()
  }));
  if (finalQuizReturn.backCount !== 1 ||
      finalQuizReturn.previousVideoClickCount !== 0 ||
      finalQuizReturn.reminderVisible ||
      !finalQuizReturn.returned ||
      // Returning clears the finished course's time summary so the next course cannot
      // inherit stale values in the floating panel.
      finalQuizReturn.inspect?.timeRequirement?.requiredSeconds !== 0 ||
      finalQuizReturn.inspect?.timeRequirement?.learnedSeconds !== 0) {
    throw new Error(`final passed quiz return failed: ${JSON.stringify(finalQuizReturn)}`);
  }

  const quizPage = await context.newPage();
  await quizPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/quiz-ai");
  await quizPage.evaluate((currentTarget) => {
    const settings = {
      aiQuizEnabled: true,
      aiQuizAutoSubmit: false,
      skipQuestions: false,
      aiEndpoint: "https://mock-ai.example/v1/chat/completions",
      aiModel: "mock-answer-model",
      aiReasoningEffort: "none",
      aiRetryCount: 2,
      aiRememberApiKey: true,
      aiApiKey: "test-only-key"
    };
    if (currentTarget === "userscript") Object.assign(window.__mockUserscriptStorage, settings);
    else Object.assign(window.__mockChromeStorage, settings);
  }, target);
  await injectHelper(quizPage);
  await quizPage.waitForSelector("#kme-learning-navigator", { timeout: 10000 });
  await quizPage.waitForSelector("#kme-learning-navigator-quiz", { state: "visible", timeout: 5000 });
  const quizInitial = await quizPage.evaluate(() => ({
    panel: document.querySelector("#kme-learning-navigator")?.innerText || "",
    inspect: window.__kmeLearningNavigator?.inspect?.()
  }));
  if (!quizInitial.panel.includes("AI 自动答题") || quizInitial.inspect?.quiz?.detected !== true) {
    throw new Error(`quiz assistant detection failed: ${JSON.stringify(quizInitial)}`);
  }

  await quizPage.locator(".kme-learning-navigator-settings").click();
  await quizPage.waitForFunction(() => document.querySelector("#kme-learning-navigator")?.classList.contains("flipped"));
  const quizConfig = await quizPage.evaluate(() => ({
    endpoint: document.querySelector('[data-kme-learning-navigator-ai-field="aiEndpoint"]')?.value,
    model: document.querySelector('[data-kme-learning-navigator-ai-field="aiModel"]')?.value,
    reasoningEffort: document.querySelector('[data-kme-learning-navigator-ai-field="aiReasoningEffort"]')?.value,
    retryCount: document.querySelector('[data-kme-learning-navigator-ai-field="aiRetryCount"]')?.value,
    keyType: document.querySelector('[data-kme-learning-navigator-ai-field="aiApiKey"]')?.type,
    keyValue: document.querySelector('[data-kme-learning-navigator-ai-field="aiApiKey"]')?.value,
    keyToggleLabel: document.querySelector('#kme-learning-navigator-ai-key-toggle')?.getAttribute("aria-label"),
    aiEnabled: document.querySelector('[data-kme-learning-navigator-setting="aiQuizEnabled"]')?.checked,
    autoSubmit: document.querySelector('[data-kme-learning-navigator-setting="aiQuizAutoSubmit"]')?.checked,
    skipQuestions: document.querySelector('[data-kme-learning-navigator-setting="skipQuestions"]')?.checked
  }));
  if (quizConfig.endpoint !== "https://mock-ai.example/v1/chat/completions" ||
      quizConfig.model !== "mock-answer-model" ||
      quizConfig.reasoningEffort !== "none" ||
      quizConfig.retryCount !== "2" ||
      quizConfig.keyType !== "password" ||
      quizConfig.keyValue !== "test-only-key" ||
      quizConfig.keyToggleLabel !== "显示 API Key" ||
      !quizConfig.aiEnabled || quizConfig.autoSubmit || quizConfig.skipQuestions) {
    throw new Error(`quiz AI config UI failed: ${JSON.stringify(quizConfig)}`);
  }
  await quizPage.locator("#kme-learning-navigator-ai-key-toggle").click();
  const visibleKey = await quizPage.evaluate(() => ({
    type: document.querySelector('[data-kme-learning-navigator-ai-field="aiApiKey"]')?.type,
    value: document.querySelector('[data-kme-learning-navigator-ai-field="aiApiKey"]')?.value,
    label: document.querySelector("#kme-learning-navigator-ai-key-toggle")?.getAttribute("aria-label")
  }));
  if (visibleKey.type !== "text" || visibleKey.value !== "test-only-key" || visibleKey.label !== "隐藏 API Key") {
    throw new Error(`quiz API key reveal failed: ${JSON.stringify(visibleKey)}`);
  }
  await quizPage.locator("#kme-learning-navigator-ai-key-toggle").click();
  await quizPage.locator('[data-kme-learning-navigator-setting="skipQuestions"]').click();
  await quizPage.waitForFunction(() => (
    document.querySelector('[data-kme-learning-navigator-setting="skipQuestions"]')?.checked &&
    !document.querySelector('[data-kme-learning-navigator-setting="aiQuizEnabled"]')?.checked &&
    document.querySelector("#kme-learning-navigator-ai-config")?.hidden
  ));
  await quizPage.locator('[data-kme-learning-navigator-setting="aiQuizEnabled"]').click();
  await quizPage.waitForFunction(() => (
    document.querySelector('[data-kme-learning-navigator-setting="aiQuizEnabled"]')?.checked &&
    !document.querySelector('[data-kme-learning-navigator-setting="skipQuestions"]')?.checked &&
    !document.querySelector("#kme-learning-navigator-ai-config")?.hidden
  ));
  await quizPage.locator(".kme-learning-navigator-done").click();
  await quizPage.waitForFunction(() => !document.querySelector("#kme-learning-navigator")?.classList.contains("flipped"));
  await quizPage.locator(".kme-learning-navigator-primary").click();
  await quizPage.waitForFunction(() => window.__kmeLearningNavigator?.inspect?.()?.running === true);
  await quizPage.waitForFunction(() => (
    document.querySelector("#kme-learning-navigator-status")?.innerText.includes("等待你启动 AI 分析")
  ));
  if (!quizPage.url().includes("/quiz-ai")) {
    throw new Error(`quiz notice was mistaken for completion: ${quizPage.url()}`);
  }

  await quizPage.locator("#kme-learning-navigator-quiz-analyze").click();
  await quizPage.waitForFunction(() => (
    window.__mockModelRequests.length === 1 &&
    window.__kmeLearningNavigator?.inspect?.()?.quiz?.answers?.length === 3
  ), undefined, { timeout: 10000 });
  const quizAnalyzed = await quizPage.evaluate(() => {
    const request = window.__mockModelRequests[0];
    return {
      request: {
        transport: request.transport,
        url: request.url,
        hasAuthorization: Boolean(request.headers?.Authorization || request.headers?.authorization),
        body: JSON.parse(request.body)
      },
      lowConfidenceRows: document.querySelectorAll(".kme-learning-navigator-quiz-result.is-low").length,
      inspect: window.__kmeLearningNavigator.inspect(),
      submitCount: window.__mockQuizSubmitCount
    };
  });
  const quizPrompt = quizAnalyzed.request.body.messages?.map((message) => message.content).join("\n") || "";
  if (quizAnalyzed.request.url !== "https://mock-ai.example/v1/chat/completions" ||
      !quizAnalyzed.request.hasAuthorization ||
      quizAnalyzed.request.body.model !== "mock-answer-model" ||
      quizAnalyzed.request.body.reasoning_effort !== "none" ||
      !quizPrompt.includes("新时代的硬道理") ||
      quizPrompt.includes("answerResult") ||
      JSON.stringify(quizAnalyzed.request.body).includes("test-only-key") ||
      quizAnalyzed.lowConfidenceRows !== 1 ||
      quizAnalyzed.submitCount !== 0) {
    throw new Error(`quiz model request / preview failed: ${JSON.stringify(quizAnalyzed)}`);
  }

  await quizPage.locator("#kme-learning-navigator-quiz-apply-trusted").click();
  try {
    await quizPage.waitForFunction(() => window.__kmeLearningNavigator?.inspect?.()?.quiz?.error.includes("测验须知"), undefined, { timeout: 5000 });
  } catch {
    const diagnostics = await quizPage.evaluate(() => {
      const dialog = document.getElementById("quiz-notice");
      const rect = dialog?.getBoundingClientRect();
      return {
        dialogText: dialog?.innerText,
        dialogDisplay: dialog ? getComputedStyle(dialog).display : "missing",
        dialogRect: rect ? { width: rect.width, height: rect.height, top: rect.top, right: rect.right } : null,
        applyDisabled: document.querySelector("#kme-learning-navigator-quiz-apply-trusted")?.disabled,
        inspect: window.__kmeLearningNavigator?.inspect?.()
      };
    });
    throw new Error(`quiz notice guard did not activate: ${JSON.stringify(diagnostics)}`);
  }
  const noticeGuard = await quizPage.evaluate(() => ({
    selected: [...document.querySelectorAll("[data-question] input")].some((input) => input.checked),
    submitCount: window.__mockQuizSubmitCount
  }));
  if (noticeGuard.selected || noticeGuard.submitCount !== 0) {
    throw new Error(`quiz notice guard failed: ${JSON.stringify(noticeGuard)}`);
  }
  await quizPage.locator("#quiz-notice-close").click();
  await quizPage.locator("#kme-learning-navigator-quiz-apply-trusted").click();
  await quizPage.waitForFunction(() => {
    const groups = [...document.querySelectorAll("[data-question]")];
    const selected = groups.map((group) => [...group.querySelectorAll("input")].map((input) => input.checked));
    return selected[0]?.[1] && selected[1]?.[0] && selected[1]?.[2] && !selected[2]?.some(Boolean);
  }, undefined, { timeout: 5000 });
  const trustedSelection = await quizPage.evaluate(() => ({
    selected: [...document.querySelectorAll("[data-question]")]
      .map((group) => [...group.querySelectorAll("input")].map((input) => input.checked)),
    submitCount: window.__mockQuizSubmitCount
  }));
  if (trustedSelection.submitCount !== 0 || trustedSelection.selected[2].some(Boolean)) {
    throw new Error(`trusted quiz answers submitted or filled low-confidence answer: ${JSON.stringify(trustedSelection)}`);
  }

  await quizPage.locator("#kme-learning-navigator-quiz-apply-all").click();
  await quizPage.waitForFunction(() => document.querySelector('[data-question="3"] input')?.checked, undefined, { timeout: 5000 });
  const quizFinal = await quizPage.evaluate(() => ({
    selected: [...document.querySelectorAll("[data-question]")]
      .map((group) => [...group.querySelectorAll("input")].map((input) => input.checked)),
    submitCount: window.__mockQuizSubmitCount,
    status: document.querySelector("#kme-learning-navigator-status")?.innerText || ""
  }));
  if (quizFinal.submitCount !== 0 || !quizFinal.status.includes("请检查后")) {
    throw new Error(`quiz apply-all / submit guard failed: ${JSON.stringify(quizFinal)}`);
  }

  await quizPage.evaluate(() => {
    window.__mockAiHttpResponses = [{
      status: 503,
      statusText: "Service Unavailable",
      responseText: JSON.stringify({ error: { message: "上游服务繁忙" } })
    }];
  });
  await quizPage.locator("#kme-learning-navigator-quiz-analyze").click();
  await quizPage.waitForFunction(() => (
    window.__mockModelRequests.length === 3 &&
    window.__kmeLearningNavigator?.inspect?.()?.quiz?.answers?.length === 3
  ), undefined, { timeout: 10000 });
  const retryState = await quizPage.evaluate(() => window.__kmeLearningNavigator.inspect().quiz);
  if (retryState.attempts !== 2 || retryState.error) {
    throw new Error(`quiz transient retry failed: ${JSON.stringify(retryState)}`);
  }

  await quizPage.evaluate(() => {
    window.__mockAiHttpResponses = [{
      status: 401,
      statusText: "Unauthorized",
      responseText: JSON.stringify({ error: { message: "上游鉴权失败 test-only-key" } })
    }];
  });
  await quizPage.locator("#kme-learning-navigator-quiz-analyze").click();
  await quizPage.waitForFunction(() => (
    window.__mockModelRequests.length === 4 &&
    window.__kmeLearningNavigator?.inspect?.()?.quiz?.error?.includes("上游鉴权失败")
  ), undefined, { timeout: 5000 });
  const upstreamErrorState = await quizPage.evaluate(() => ({
    error: window.__kmeLearningNavigator.inspect().quiz.error,
    attempts: window.__kmeLearningNavigator.inspect().quiz.attempts,
    requests: window.__mockModelRequests.length,
    visibleError: document.querySelector("#kme-learning-navigator-quiz-error")?.innerText || ""
  }));
  if (upstreamErrorState.attempts !== 1 ||
      upstreamErrorState.requests !== 4 ||
      !upstreamErrorState.visibleError.includes("上游鉴权失败") ||
      upstreamErrorState.error.includes("test-only-key")) {
    throw new Error(`quiz upstream error display failed: ${JSON.stringify(upstreamErrorState)}`);
  }

  await quizPage.evaluate(() => {
    const retry = document.querySelector('[data-kme-learning-navigator-ai-field="aiRetryCount"]');
    retry.value = "1";
    retry.dispatchEvent(new Event("change", { bubbles: true }));
    window.__mockAiResponse = "model returned plain text";
  });
  await quizPage.locator("#kme-learning-navigator-quiz-analyze").click();
  await quizPage.waitForFunction(() => (
    window.__mockModelRequests.length === 6 &&
    window.__kmeLearningNavigator?.inspect?.()?.quiz?.error?.includes("JSON")
  ), undefined, { timeout: 5000 });
  const quizErrorState = await quizPage.evaluate(() => ({
    error: window.__kmeLearningNavigator.inspect().quiz.error,
    requests: window.__mockModelRequests.length,
    submitCount: window.__mockQuizSubmitCount
  }));
  if (!quizErrorState.error.includes("JSON") || quizErrorState.requests !== 6 || quizErrorState.submitCount !== 0) {
    throw new Error(`quiz malformed-response guard failed: ${JSON.stringify(quizErrorState)}`);
  }

  const autoQuizPage = await context.newPage();
  await autoQuizPage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/quiz-ai-auto");
  await autoQuizPage.evaluate((currentTarget) => {
    window.__mockQuizConfirmDelayMs = 3500;
    const settings = {
      aiQuizEnabled: true,
      aiQuizAutoSubmit: true,
      skipQuestions: false,
      aiEndpoint: "https://mock-ai.example/v1/chat/completions",
      aiModel: "mock-answer-model",
      aiRememberApiKey: true,
      aiApiKey: "test-only-key"
    };
    if (currentTarget === "userscript") Object.assign(window.__mockUserscriptStorage, settings);
    else Object.assign(window.__mockChromeStorage, settings);
  }, target);
  await injectHelper(autoQuizPage);
  await autoQuizPage.waitForSelector("#kme-learning-navigator-quiz", { state: "visible", timeout: 5000 });
  const autoModeUi = await autoQuizPage.evaluate(() => ({
    enabled: document.querySelector('[data-kme-learning-navigator-setting="aiQuizAutoSubmit"]')?.checked,
    analyzeHidden: document.querySelector("#kme-learning-navigator-quiz-analyze")?.hidden,
    applyActionsDisplay: getComputedStyle(document.querySelector("#kme-learning-navigator-quiz-apply-actions")).display,
    inspect: window.__kmeLearningNavigator?.inspect?.()
  }));
  if (!autoModeUi.enabled || !autoModeUi.analyzeHidden || autoModeUi.applyActionsDisplay !== "none" || autoModeUi.inspect?.quiz?.autoSubmit !== true) {
    throw new Error(`automatic quiz mode UI failed: ${JSON.stringify(autoModeUi)}`);
  }
  await autoQuizPage.locator(".kme-learning-navigator-primary").click();
  await autoQuizPage.waitForFunction(() => window.__mockNextLessonCount === 1, undefined, { timeout: 15000 });
  const autoQuizState = await autoQuizPage.evaluate(() => ({
    inspect: window.__kmeLearningNavigator.inspect(),
    requests: window.__mockModelRequests.length,
    noticeCloseCount: window.__mockQuizNoticeCloseCount,
    submitCount: window.__mockQuizSubmitCount,
    confirmCount: window.__mockQuizConfirmCount,
    nextLessonCount: window.__mockNextLessonCount,
    selections: window.__mockSubmittedSelections
  }));
  const expectedAutoSelections = [
    [false, true, false, false],
    [true, false, true, false],
    [true, false]
  ];
  if (autoQuizState.requests !== 1 ||
      autoQuizState.noticeCloseCount !== 1 ||
      autoQuizState.submitCount !== 1 ||
      autoQuizState.confirmCount !== 1 ||
      autoQuizState.nextLessonCount !== 1 ||
      JSON.stringify(autoQuizState.selections) !== JSON.stringify(expectedAutoSelections) ||
      autoQuizState.inspect?.quiz?.phase !== "completed" ||
      autoQuizState.inspect?.running !== true) {
    throw new Error(`automatic quiz pipeline failed: ${JSON.stringify(autoQuizState)}`);
  }
  await autoQuizPage.waitForTimeout(2600);
  const autoQuizNoRepeat = await autoQuizPage.evaluate(() => ({
    requests: window.__mockModelRequests.length,
    submitCount: window.__mockQuizSubmitCount,
    confirmCount: window.__mockQuizConfirmCount,
    nextLessonCount: window.__mockNextLessonCount
  }));
  if (Object.values(autoQuizNoRepeat).some((count) => count !== 1)) {
    throw new Error(`automatic quiz repeated an action: ${JSON.stringify(autoQuizNoRepeat)}`);
  }

  const autoQuizResultFailurePage = await context.newPage();
  await autoQuizResultFailurePage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/quiz-ai-auto-result-failure");
  await autoQuizResultFailurePage.evaluate((currentTarget) => {
    const settings = {
      aiQuizEnabled: true,
      aiQuizAutoSubmit: true,
      skipQuestions: false,
      aiEndpoint: "https://mock-ai.example/v1/chat/completions",
      aiModel: "mock-answer-model",
      aiRememberApiKey: true,
      aiApiKey: "test-only-key"
    };
    if (currentTarget === "userscript") Object.assign(window.__mockUserscriptStorage, settings);
    else Object.assign(window.__mockChromeStorage, settings);
  }, target);
  await injectHelper(autoQuizResultFailurePage);
  await autoQuizResultFailurePage.waitForSelector("#kme-learning-navigator-quiz", { state: "visible", timeout: 5000 });
  await autoQuizResultFailurePage.locator(".kme-learning-navigator-primary").click();
  await autoQuizResultFailurePage.waitForFunction(() => {
    const inspect = window.__kmeLearningNavigator?.inspect?.();
    return inspect?.quiz?.phase === "failed" && inspect?.running === false;
  }, undefined, { timeout: 15000 });
  const autoQuizResultFailure = await autoQuizResultFailurePage.evaluate(() => ({
    inspect: window.__kmeLearningNavigator.inspect(),
    requests: window.__mockModelRequests.length,
    submitCount: window.__mockQuizSubmitCount,
    confirmCount: window.__mockQuizConfirmCount,
    nextLessonCount: window.__mockNextLessonCount
  }));
  if (!autoQuizResultFailure.inspect.quiz.error.includes("未通过") ||
      autoQuizResultFailure.requests !== 1 ||
      autoQuizResultFailure.submitCount !== 1 ||
      autoQuizResultFailure.confirmCount !== 1 ||
      autoQuizResultFailure.nextLessonCount !== 0) {
    throw new Error(`stable quiz failure detection failed: ${JSON.stringify(autoQuizResultFailure)}`);
  }

  const autoQuizFailurePage = await context.newPage();
  await autoQuizFailurePage.goto("https://pc.kmelearning.com/jsncxyslhs/home/course/quiz-ai-auto-failure");
  await autoQuizFailurePage.evaluate((currentTarget) => {
    const settings = {
      aiQuizEnabled: true,
      aiQuizAutoSubmit: true,
      skipQuestions: false,
      aiEndpoint: "https://mock-ai.example/v1/chat/completions",
      aiModel: "mock-answer-model",
      aiRememberApiKey: true,
      aiApiKey: "test-only-key"
    };
    if (currentTarget === "userscript") Object.assign(window.__mockUserscriptStorage, settings);
    else Object.assign(window.__mockChromeStorage, settings);
  }, target);
  await injectHelper(autoQuizFailurePage);
  await autoQuizFailurePage.waitForSelector("#kme-learning-navigator-quiz", { state: "visible", timeout: 5000 });
  await autoQuizFailurePage.evaluate(() => { window.__mockAiResponse = "model returned plain text"; });
  await autoQuizFailurePage.locator(".kme-learning-navigator-primary").click();
  await autoQuizFailurePage.waitForFunction(() => {
    const inspect = window.__kmeLearningNavigator?.inspect?.();
    return inspect?.quiz?.phase === "failed" && inspect?.running === false;
  }, undefined, { timeout: 15000 });
  const autoQuizFailure = await autoQuizFailurePage.evaluate(() => ({
    inspect: window.__kmeLearningNavigator.inspect(),
    requests: window.__mockModelRequests.length,
    submitCount: window.__mockQuizSubmitCount,
    confirmCount: window.__mockQuizConfirmCount,
    nextLessonCount: window.__mockNextLessonCount
  }));
  if (!autoQuizFailure.inspect.quiz.error.includes("JSON") ||
      autoQuizFailure.inspect.quiz.attempts !== 2 ||
      autoQuizFailure.requests !== 2 ||
      autoQuizFailure.submitCount !== 0 ||
      autoQuizFailure.confirmCount !== 0 ||
      autoQuizFailure.nextLessonCount !== 0) {
    throw new Error(`automatic quiz failure guard failed: ${JSON.stringify(autoQuizFailure)}`);
  }

  console.log(JSON.stringify({
    ok: true,
    target,
    homeTaskNavigation: {
      unfinished: homeInitial.taskButtons,
      log: homeFinal.log
    },
    initialCatalogCount: initial.catalog.length,
    progress: {
      initial: "1/3",
      final: "2/3"
    },
    log: finalState.log,
    timeShort: {
      replayCount: timeState.replayCount,
      recordRefreshCount: timeState.recordRefreshCount,
      requiredSeconds: timeState.inspect.timeRequirement.requiredSeconds,
      learnedSeconds: timeState.inspect.timeRequirement.learnedSeconds
    },
    endedRecorded: {
      replayCount: endedRecordedState.replayCount,
      quizClickCount: endedRecordedState.quizClickCount,
      recordRefreshCount: endedRecordedState.recordRefreshCount,
      requiredSeconds: endedRecordedState.inspect.timeRequirement.requiredSeconds,
      learnedSeconds: endedRecordedState.inspect.timeRequirement.learnedSeconds
    },
    stalledPlaybackRecovery: {
      stalledPlayCount: stalledPlaybackRecovery.stalledPlayCount,
      requests: stalledPlaybackRecovery.requests,
      submitCount: stalledPlaybackRecovery.submitCount,
      confirmCount: stalledPlaybackRecovery.confirmCount,
      nextLessonCount: stalledPlaybackRecovery.nextLessonCount
    },
    finalQuizReturn: {
      backCount: finalQuizReturn.backCount,
      previousVideoClickCount: finalQuizReturn.previousVideoClickCount,
      requiredSeconds: finalQuizReturn.inspect.timeRequirement.requiredSeconds,
      learnedSeconds: finalQuizReturn.inspect.timeRequirement.learnedSeconds
    },
    aiQuiz: {
      questions: quizAnalyzed.inspect.quiz.questions,
      answers: quizAnalyzed.inspect.quiz.answers.length,
      transport: quizAnalyzed.request.transport,
      lowConfidenceRows: quizAnalyzed.lowConfidenceRows,
      submitCount: quizFinal.submitCount,
      malformedResponseGuard: Boolean(quizErrorState.error)
    },
    automaticQuiz: {
      requests: autoQuizState.requests,
      submitCount: autoQuizState.submitCount,
      confirmCount: autoQuizState.confirmCount,
      nextLessonCount: autoQuizState.nextLessonCount,
      noRepeat: Object.values(autoQuizNoRepeat).every((count) => count === 1),
      stableResultFailure: autoQuizResultFailure.inspect.quiz.phase === "failed",
      failureAttempts: autoQuizFailure.requests
    },
    currentPage: "电子邮件安全"
  }, null, 2));
} finally {
  await browser.close();
}
