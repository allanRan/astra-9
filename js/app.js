(function () {
  "use strict";

  const STORAGE_KEY = "astra9-python-game-state-v2";
  const nodes = [
    { x: 12, y: 73 },
    { x: 24, y: 38 },
    { x: 39, y: 62 },
    { x: 53, y: 31 },
    { x: 66, y: 61 },
    { x: 78, y: 34 },
    { x: 88, y: 57 },
    { x: 72, y: 79 }
  ];

  const achievements = [
    { id: "first-task", title: "Esimene samm", test: (state) => state.completedTaskIds.length >= 1 },
    { id: "first-topic", title: "Teema meister", test: (state) => state.completedTaskIds.length >= 10 },
    { id: "halfway", title: "Poolel teel", test: (state) => state.completedTaskIds.length >= Math.ceil(totalTasks() / 2) },
    { id: "captain", title: "Astra kapten", test: (state) => state.completedTaskIds.length >= totalTasks() }
  ];

  const dom = {
    levelCounter: document.getElementById("levelCounter"),
    taskCounter: document.getElementById("taskCounter"),
    xpCounter: document.getElementById("xpCounter"),
    progressFill: document.getElementById("progressFill"),
    topicLabel: document.getElementById("topicLabel"),
    missionTitle: document.getElementById("missionTitle"),
    missionStory: document.getElementById("missionStory"),
    missionGoal: document.getElementById("missionGoal"),
    missionCheck: document.getElementById("missionCheck"),
    taskInputs: document.getElementById("taskInputs"),
    taskTrail: document.getElementById("taskTrail"),
    hintStep: document.getElementById("hintStep"),
    hintText: document.getElementById("hintText"),
    achievementList: document.getElementById("achievementList"),
    runtimeStatus: document.getElementById("runtimeStatus"),
    codeEditor: document.getElementById("codeEditor"),
    runButton: document.getElementById("runButton"),
    resetButton: document.getElementById("resetButton"),
    hintButton: document.getElementById("hintButton"),
    nextButton: document.getElementById("nextButton"),
    feedback: document.getElementById("feedback"),
    worldState: document.getElementById("worldState"),
    worldNodes: document.getElementById("worldNodes"),
    rocket: document.getElementById("rocket"),
    consoleOutput: document.getElementById("consoleOutput"),
    clearConsoleButton: document.getElementById("clearConsoleButton")
  };

  let state = loadState();

  function defaultState() {
    return {
      currentLevel: 0,
      currentTask: 0,
      xp: 0,
      completedTaskIds: [],
      unlockedAchievements: [],
      solvedCurrent: false,
      hintIndex: 0
    };
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || !Array.isArray(saved.completedTaskIds)) {
        return defaultState();
      }

      const nextState = {
        ...defaultState(),
        ...saved
      };
      clampState(nextState);
      return nextState;
    } catch (error) {
      return defaultState();
    }
  }

  function clampState(nextState) {
    nextState.currentLevel = Math.min(
      Math.max(nextState.currentLevel || 0, 0),
      window.ASTRA_LEVELS.length - 1
    );
    const level = window.ASTRA_LEVELS[nextState.currentLevel];
    nextState.currentTask = Math.min(
      Math.max(nextState.currentTask || 0, 0),
      level.tasks.length - 1
    );
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function totalTasks() {
    return window.ASTRA_LEVELS.reduce((sum, level) => sum + level.tasks.length, 0);
  }

  function currentLevel() {
    return window.ASTRA_LEVELS[state.currentLevel];
  }

  function currentTask() {
    return currentLevel().tasks[state.currentTask];
  }

  function isTaskComplete(taskItem) {
    return state.completedTaskIds.includes(taskItem.id);
  }

  function levelComplete(level) {
    return level.tasks.every((taskItem) => isTaskComplete(taskItem));
  }

  function completedInLevel(level) {
    return level.tasks.filter((taskItem) => isTaskComplete(taskItem)).length;
  }

  function currentSolved() {
    return state.solvedCurrent || isTaskComplete(currentTask());
  }

  function render() {
    const level = currentLevel();
    const taskItem = currentTask();
    const completeCount = state.completedTaskIds.length;
    const progress = (completeCount / totalTasks()) * 100;
    const solved = currentSolved();
    const finalTask =
      state.currentLevel === window.ASTRA_LEVELS.length - 1 &&
      state.currentTask === level.tasks.length - 1;

    dom.levelCounter.textContent = `${state.currentLevel + 1}/${window.ASTRA_LEVELS.length}`;
    dom.taskCounter.textContent = `${state.currentTask + 1}/${level.tasks.length}`;
    dom.xpCounter.textContent = state.xp;
    dom.progressFill.style.width = `${progress}%`;
    dom.topicLabel.textContent = level.topic;
    dom.missionTitle.textContent = taskItem.title;
    dom.missionStory.textContent = level.story;
    dom.missionGoal.textContent = taskItem.goal;
    dom.missionCheck.textContent = taskItem.check;
    dom.taskInputs.textContent = taskItem.inputs.length
      ? `Test-sisend: ${taskItem.inputs.map((input) => `"${input}"`).join(", ")}`
      : "Test-sisend puudub.";
    dom.hintStep.textContent = `${state.hintIndex}/${taskItem.hints.length}`;
    dom.hintText.textContent =
      state.hintIndex === 0
        ? "Vajuta Hint, kui vajad väikest tõuget."
        : taskItem.hints[state.hintIndex - 1];
    dom.nextButton.disabled = !solved || finalTask;
    dom.nextButton.textContent = finalTask && solved ? "Valmis" : "Next";
    dom.worldState.textContent = solved
      ? `ülesanne ${state.currentTask + 1} valmis`
      : `ülesanne ${state.currentTask + 1}/${level.tasks.length}`;

    if (dom.codeEditor.dataset.taskId !== taskItem.id) {
      dom.codeEditor.value = taskItem.starterCode;
      dom.codeEditor.dataset.taskId = taskItem.id;
      dom.consoleOutput.textContent = "print() väljund ilmub siia.";
      setFeedback("neutral", "Käivita kood, et missioon proovile panna.");
    }

    renderTaskTrail(level);
    renderWorld();
    renderAchievements();
    moveRocket();
  }

  function renderTaskTrail(level) {
    dom.taskTrail.innerHTML = "";
    level.tasks.forEach((taskItem, index) => {
      const dot = document.createElement("span");
      dot.className = "task-dot";
      dot.textContent = String(index + 1);
      if (isTaskComplete(taskItem)) {
        dot.classList.add("complete");
      } else if (index === state.currentTask) {
        dot.classList.add("active");
      }
      dom.taskTrail.appendChild(dot);
    });
  }

  function renderWorld() {
    dom.worldNodes.innerHTML = "";
    window.ASTRA_LEVELS.forEach((level, index) => {
      const node = document.createElement("div");
      const label = document.createElement("span");
      const progress = document.createElement("span");
      node.className = "world-node";
      label.textContent = level.nodeLabel;
      progress.className = "node-progress";
      progress.textContent = `${completedInLevel(level)}/${level.tasks.length}`;
      node.style.left = `${nodes[index].x}%`;
      node.style.top = `${nodes[index].y}%`;

      if (levelComplete(level)) {
        node.classList.add("complete");
      } else if (index === state.currentLevel) {
        node.classList.add("active");
      }

      node.append(label, progress);
      dom.worldNodes.appendChild(node);
    });
  }

  function renderAchievements() {
    dom.achievementList.innerHTML = "";
    achievements.forEach((achievement) => {
      const badge = document.createElement("span");
      badge.className = "achievement";
      badge.textContent = achievement.title;
      if (state.unlockedAchievements.includes(achievement.id)) {
        badge.classList.add("unlocked");
      }
      dom.achievementList.appendChild(badge);
    });
  }

  function moveRocket() {
    const current = nodes[state.currentLevel];
    const next = nodes[Math.min(state.currentLevel + 1, nodes.length - 1)];
    const level = currentLevel();
    const solvedOffset = currentSolved() ? 1 : 0;
    const taskProgress = Math.min((state.currentTask + solvedOffset) / level.tasks.length, 1);
    const x = current.x + (next.x - current.x) * taskProgress;
    const y = current.y + (next.y - current.y) * taskProgress;
    dom.rocket.style.left = `${x}%`;
    dom.rocket.style.top = `${y}%`;
    dom.rocket.style.transform = "translate(-50%, -50%) rotate(38deg)";
  }

  function setFeedback(type, message) {
    dom.feedback.className = `feedback ${type}`;
    dom.feedback.textContent = message;
  }

  function updateRuntimeStatus(message) {
    dom.runtimeStatus.textContent = message;
  }

  function checkSourceRules(taskItem, source) {
    if (!taskItem.sourceChecks) {
      return null;
    }

    for (const check of taskItem.sourceChecks) {
      const regex = new RegExp(check.pattern);
      if (!regex.test(source)) {
        return check.message;
      }
    }

    return null;
  }

  async function runCurrentTask() {
    const taskItem = currentTask();
    const source = dom.codeEditor.value;
    const sourceProblem = checkSourceRules(taskItem, source);

    if (sourceProblem) {
      setFeedback("error", sourceProblem);
      return;
    }

    dom.runButton.disabled = true;
    updateRuntimeStatus("käivitan");

    try {
      const result = await window.PythonRunner.run(source, taskItem.validate, taskItem.inputs);
      dom.consoleOutput.textContent = result.output || "(väljund puudub)";

      if (result.passed) {
        completeTask(taskItem, result.feedback);
      } else {
        state.solvedCurrent = isTaskComplete(taskItem);
        setFeedback("error", result.feedback || "Kood jooksis, aga missiooni tingimus pole veel täidetud.");
      }
    } catch (error) {
      state.solvedCurrent = isTaskComplete(taskItem);
      dom.consoleOutput.textContent = String(error);
      setFeedback("error", friendlyError(error));
    } finally {
      dom.runButton.disabled = false;
      updateRuntimeStatus("Skulpt valmis");
      saveState();
      render();
    }
  }

  function friendlyError(error) {
    const text = String(error);
    if (text.includes("SyntaxError")) {
      return "Python ei saanud koodi lugeda. Kontrolli sulge, jutumärke ja taandeid.";
    }
    if (text.includes("NameError")) {
      return "Mõni nimi on enne kasutamist loomata. Kontrolli muutujate ja funktsioonide nimesid.";
    }
    if (text.includes("IndentationError")) {
      return "Taanded läksid paigast. Python tahab ploki sees ühtlast taanet.";
    }
    if (text.includes("TimeLimitError") || text.includes("time limit")) {
      return "Kood jooksis liiga kaua. Kontrolli, et while tsükkel liiguks lõpu poole.";
    }
    if (text.includes("IndexError")) {
      return "Kood küsis listist või sisenditest väärtust, mida seal ei olnud.";
    }
    return "Kood peatus veaga. Vaata väljundit ja proovi üks väike parandus korraga.";
  }

  function completeTask(taskItem, message) {
    state.solvedCurrent = true;
    let xpMessage = "XP juba kirjas";

    if (!state.completedTaskIds.includes(taskItem.id)) {
      state.completedTaskIds.push(taskItem.id);
      state.xp += taskItem.xp;
      unlockAchievements();
      pulseRocket();
      xpMessage = `+${taskItem.xp} XP`;
    }

    setFeedback("success", `${message} ${xpMessage}`);
  }

  function unlockAchievements() {
    achievements.forEach((achievement) => {
      if (!state.unlockedAchievements.includes(achievement.id) && achievement.test(state)) {
        state.unlockedAchievements.push(achievement.id);
      }
    });
  }

  function pulseRocket() {
    dom.rocket.classList.remove("boost");
    window.requestAnimationFrame(() => {
      dom.rocket.classList.add("boost");
    });
  }

  function resetTask() {
    const taskItem = currentTask();
    dom.codeEditor.value = taskItem.starterCode;
    dom.consoleOutput.textContent = "print() väljund ilmub siia.";
    state.solvedCurrent = isTaskComplete(taskItem);
    state.hintIndex = 0;
    setFeedback("neutral", "Ülesanne lähtestatud. Proovi uuesti rahuliku tempoga.");
    saveState();
    render();
  }

  function showHint() {
    const taskItem = currentTask();
    state.hintIndex = Math.min(state.hintIndex + 1, taskItem.hints.length);
    saveState();
    render();
  }

  function nextTask() {
    if (!currentSolved()) {
      return;
    }

    const level = currentLevel();
    if (state.currentTask < level.tasks.length - 1) {
      state.currentTask += 1;
    } else if (state.currentLevel < window.ASTRA_LEVELS.length - 1) {
      state.currentLevel += 1;
      state.currentTask = 0;
    } else {
      return;
    }

    state.solvedCurrent = isTaskComplete(currentTask());
    state.hintIndex = 0;
    saveState();
    render();
  }

  function clearConsole() {
    dom.consoleOutput.textContent = "";
  }

  function handleEditorKeys(event) {
    if (event.key === "Tab") {
      event.preventDefault();
      const start = dom.codeEditor.selectionStart;
      const end = dom.codeEditor.selectionEnd;
      dom.codeEditor.value =
        dom.codeEditor.value.slice(0, start) + "    " + dom.codeEditor.value.slice(end);
      dom.codeEditor.selectionStart = dom.codeEditor.selectionEnd = start + 4;
    }

    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      runCurrentTask();
    }
  }

  function bindEvents() {
    dom.runButton.addEventListener("click", runCurrentTask);
    dom.resetButton.addEventListener("click", resetTask);
    dom.hintButton.addEventListener("click", showHint);
    dom.nextButton.addEventListener("click", nextTask);
    dom.clearConsoleButton.addEventListener("click", clearConsole);
    dom.codeEditor.addEventListener("keydown", handleEditorKeys);
  }

  bindEvents();
  render();
})();
