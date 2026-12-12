(() => {
      const COLOR_NAMES = { R: "Red", B: "Blue", Y: "Yellow" };
      const LOCATION_NAMES = [
        "Bracket 1 · Left", "Bracket 1 · Right", "Bracket 2 · Left", "Bracket 2 · Right",
        "Bracket 3 · Left", "Bracket 3 · Right", "Bracket 4 · Left", "Bracket 4 · Right"
      ];
      const cells = Array(8).fill(null);
      const history = [];
      const doubleInputCells = new Set();
      const doublePairNumbers = new Map();
      let targetColor = null;
      let doubleEntry = false;
      let nextDoublePairNumber = 1;
      let currentRunAssessment = null;

      const cellButtons = [...document.querySelectorAll(".cell")];
      const colorButtons = [...document.querySelectorAll(".color-button")];
      const targetButtons = [...document.querySelectorAll(".target-button")];
      const entryStatus = document.getElementById("entryStatus");
      const winnerStatus = document.getElementById("winnerStatus");
      const backButton = document.getElementById("backButton");
      const clearButton = document.getElementById("clearButton");
      const enterButton = document.getElementById("enterButton");
      const reverseRunButton = document.getElementById("reverseRunButton");
      const eraseRunsButton = document.getElementById("eraseRunsButton");
      const runListingCount = document.getElementById("runListingCount");
      const runTallySummary = document.getElementById("runTallySummary");
      const runListingBody = document.getElementById("runListingBody");
      const runEntries = [];
      const MAX_RUNS = 15;
      const doubleButton = document.getElementById("doubleButton");
      const doubleState = document.getElementById("doubleState");
      const resultsPanel = document.getElementById("resultsPanel");
      const rulesToggles = [...document.querySelectorAll(".rules-info-button")];
      const algorithmRules = document.getElementById("algorithmRules");
      const rulesOverlay = document.getElementById("rulesOverlay");
      const rulesCloseButton = document.getElementById("rulesCloseButton");
      const routeOutput = document.getElementById("routeOutput");
      const setupPanel = document.querySelector(".setup");
      const inputColumn = document.querySelector(".input-column");
      const servicePanel = document.querySelector(".service-panel");
      const resultsPanelAnchor = document.getElementById("resultsPanel");
      const rulesInfoRow = setupPanel.querySelector(".rules-info-row-input");
      const serviceHeading = document.getElementById("serviceHeading");
      const serviceHeadingRow = serviceHeading.parentElement;
      const serviceInfoButton = document.getElementById("rulesToggleService");
      let rulesDialogTrigger = null;

      function isWideDesktopLayout() {
        const ratio = window.innerWidth / Math.max(window.innerHeight, 1);
        return window.innerWidth >= 621 && ratio >= (16 / 9);
      }

      function syncRulesToggleState(desktopLayout = isWideDesktopLayout()) {
        rulesToggles.forEach(toggle => {
          if (desktopLayout) {
            toggle.removeAttribute("aria-expanded");
            toggle.setAttribute("aria-haspopup", "dialog");
            toggle.setAttribute("aria-label", "Open Grandmasters color guide");
          } else {
            toggle.removeAttribute("aria-haspopup");
            toggle.setAttribute("aria-expanded", String(!algorithmRules.hidden));
            toggle.setAttribute("aria-label", algorithmRules.hidden ? "Show Grandmasters color guide" : "Hide Grandmasters color guide");
          }
        });
      }

      function closeRulesOverlay(restoreFocus = true) {
        if (rulesOverlay.hidden) return;
        rulesOverlay.hidden = true;
        algorithmRules.hidden = true;
        algorithmRules.removeAttribute("role");
        algorithmRules.removeAttribute("aria-modal");
        document.body.classList.remove("rules-modal-open");
        const trigger = rulesDialogTrigger;
        rulesDialogTrigger = null;
        syncRulesToggleState();
        if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true });
      }

      function openRulesOverlay(trigger) {
        rulesDialogTrigger = trigger;
        algorithmRules.hidden = false;
        algorithmRules.setAttribute("role", "dialog");
        algorithmRules.setAttribute("aria-modal", "true");
        rulesOverlay.hidden = false;
        document.body.classList.add("rules-modal-open");
        syncRulesToggleState(true);
        rulesCloseButton.focus({ preventScroll: true });
      }

      function updateServicePanelVisibility() {
        servicePanel.classList.toggle("is-unselected-empty", !targetColor && routeOutput.parentElement !== servicePanel);
      }

      function updateServiceHeadingVisibility() {
        const desktopLayout = isWideDesktopLayout();
        const showHeading = desktopLayout || Boolean(targetColor);
        serviceHeading.hidden = !showHeading;
        servicePanel.classList.toggle("has-heading", showHeading);
      }

      function placeRouteOutput() {
        const mobileLayout = window.innerWidth <= 620;
        const ratio = window.innerWidth / Math.max(window.innerHeight, 1);
        const desktopLayout = isWideDesktopLayout();
        if (!desktopLayout && !rulesOverlay.hidden) closeRulesOverlay(false);
        if (mobileLayout) {
          if (algorithmRules.parentElement !== setupPanel || algorithmRules.nextElementSibling !== rulesInfoRow) {
            setupPanel.insertBefore(algorithmRules, rulesInfoRow);
          }
          if (serviceInfoButton.parentElement !== rulesInfoRow) rulesInfoRow.append(serviceInfoButton);
        } else if (desktopLayout) {
          if (algorithmRules.parentElement !== rulesOverlay) {
            algorithmRules.hidden = true;
            rulesOverlay.append(algorithmRules);
          }
          if (serviceInfoButton.parentElement !== serviceHeadingRow) serviceHeadingRow.append(serviceInfoButton);
        } else {
          if (algorithmRules.parentElement !== inputColumn) inputColumn.append(algorithmRules);
          if (serviceInfoButton.parentElement !== serviceHeadingRow) serviceHeadingRow.append(serviceInfoButton);
        }

        const placeUnderInputs = mobileLayout || (window.innerWidth >= 621 && ratio < (16 / 9));
        if (placeUnderInputs) {
          const routeAnchor = mobileLayout ? algorithmRules : rulesInfoRow;
          if (routeOutput.parentElement !== setupPanel || routeOutput.nextElementSibling !== routeAnchor) {
            setupPanel.insertBefore(routeOutput, routeAnchor);
          }
        } else if (routeOutput.parentElement !== servicePanel) {
          servicePanel.insertBefore(routeOutput, resultsPanelAnchor);
        }
        updateServiceHeadingVisibility();
        updateServicePanelVisibility();
        syncRulesToggleState(desktopLayout);
      }

      placeRouteOutput();
      window.addEventListener("resize", placeRouteOutput, { passive: true });

      rulesToggles.forEach(rulesToggle => rulesToggle.addEventListener("click", () => {
        if (isWideDesktopLayout()) {
          openRulesOverlay(rulesToggle);
          return;
        }
        const expanded = algorithmRules.hidden;
        algorithmRules.hidden = !expanded;
        syncRulesToggleState(false);
      }));

      rulesCloseButton.addEventListener("click", () => closeRulesOverlay());
      rulesOverlay.addEventListener("click", event => {
        if (event.target === rulesOverlay) closeRulesOverlay();
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !rulesOverlay.hidden) {
          event.preventDefault();
          closeRulesOverlay();
        }
      });

      function colorizeNames(element, text) {
        const colorCodes = { Red: "R", Blue: "B", Yellow: "Y" };
        const pattern = /\b(Red|Blue|Yellow)\b/g;
        let cursor = 0;
        element.replaceChildren();
        for (const match of text.matchAll(pattern)) {
          if (match.index > cursor) element.append(document.createTextNode(text.slice(cursor, match.index)));
          const colorName = document.createElement("span");
          colorName.className = `route-option color-${colorCodes[match[0]]}`;
          colorName.textContent = match[0];
          element.append(colorName);
          cursor = match.index + match[0].length;
        }
        if (cursor < text.length) element.append(document.createTextNode(text.slice(cursor)));
      }

      function updateBoard() {
        const nextCell = cells.indexOf(null);
        updateServiceHeadingVisibility();
        updateServicePanelVisibility();
        cellButtons.forEach((button, index) => {
          const color = cells[index];
          const isDoubleNext = doubleEntry && !color && index >= nextCell && index <= nextCell + 1;
          const storedPairNumber = doublePairNumbers.get(index);
          const displayPairNumber = isDoubleNext ? nextDoublePairNumber : storedPairNumber;
          const isDoublePairStart = storedPairNumber !== undefined && doublePairNumbers.get(index - 1) !== storedPairNumber;
          button.classList.toggle("is-empty", !color);
          button.classList.toggle("is-next", index === nextCell && !doubleEntry);
          button.classList.toggle("is-double-next", isDoubleNext);
          button.classList.toggle("is-double", doubleInputCells.has(index));
          button.classList.toggle("is-double-pair-start", isDoublePairStart);
          if (displayPairNumber !== undefined) button.dataset.doubleSequence = String(displayPairNumber);
          else delete button.dataset.doubleSequence;
          button.classList.remove("color-R", "color-B", "color-Y");
          if (color) button.classList.add(`color-${color}`);
          button.querySelector(".cell-value").textContent = color ? COLOR_NAMES[color] : isDoubleNext || index === nextCell ? "Choose" : "";
          const pairDescription = displayPairNumber !== undefined ? `, double input pair ${displayPairNumber}` : "";
          button.setAttribute("aria-label", `Cell ${index + 1}, ${LOCATION_NAMES[index]}, ${color ? COLOR_NAMES[color] : isDoubleNext || index === nextCell ? "Choose" : "empty"}${pairDescription}`);
        });
        const filled = cells.filter(Boolean).length;
        if (filled >= 7) doubleEntry = false;
        entryStatus.textContent = nextCell < 0
          ? "8 of 8 cells set. Your bracket color sequence is complete. Use Back or Clear to revise it."
          : doubleEntry
            ? `${filled} of 8 cells set. Double fills the next two cells with one color, then turns off.`
            : filled === 7
              ? "7 of 8 cells set. Double is unavailable because only one cell remains."
              : `${filled} of 8 cells set. Empty cells are explored as possible Red, Blue, or Yellow choices.`;
        colorButtons.forEach(button => { button.disabled = nextCell < 0; });
        backButton.disabled = history.length === 0;
        clearButton.disabled = filled === 0;
        doubleButton.disabled = filled >= 7;
        doubleButton.setAttribute("aria-pressed", String(doubleEntry));
        doubleState.textContent = doubleEntry ? "ON" : "OFF";
        targetButtons.forEach(button => {
          const selected = button.dataset.color === targetColor;
          button.setAttribute("aria-pressed", String(selected));
        });
        winnerStatus.textContent = targetColor
          ? `Your Grandmasters target is ${COLOR_NAMES[targetColor]}. Choose another color to change the goal.`
          : "Choose the color you want to advance during your Grandmasters run. Guidance updates as you enter cells.";
      }

      function addColor(color) {
        const nextCell = cells.indexOf(null);
        if (nextCell < 0) return;
        history.push({
          cells: cells.slice(),
          doubleInputCells: [...doubleInputCells],
          doublePairNumbers: [...doublePairNumbers],
          nextDoublePairNumber
        });
        cells[nextCell] = color;
        if (doubleEntry && nextCell + 1 < cells.length) {
          const pairNumber = nextDoublePairNumber++;
          cells[nextCell + 1] = color;
          doubleInputCells.add(nextCell);
          doubleInputCells.add(nextCell + 1);
          doublePairNumbers.set(nextCell, pairNumber);
          doublePairNumbers.set(nextCell + 1, pairNumber);
        }
        doubleEntry = false;
        updateBoard();
        refreshLiveCalculation();
      }

      colorButtons.forEach(button => button.addEventListener("click", () => addColor(button.dataset.color)));

      doubleButton.addEventListener("click", () => {
        if (doubleButton.disabled) return;
        doubleEntry = !doubleEntry;
        updateBoard();
        refreshLiveCalculation();
      });

      backButton.addEventListener("click", () => {
        if (!history.length) return;
        const previous = history.pop();
        cells.splice(0, cells.length, ...previous.cells);
        doubleInputCells.clear();
        previous.doubleInputCells.forEach(index => doubleInputCells.add(index));
        doublePairNumbers.clear();
        previous.doublePairNumbers.forEach(([index, pairNumber]) => doublePairNumbers.set(index, pairNumber));
        nextDoublePairNumber = previous.nextDoublePairNumber;
        updateBoard();
        refreshLiveCalculation();
      });

      clearButton.addEventListener("click", () => {
        cells.fill(null);
        doubleInputCells.clear();
        doublePairNumbers.clear();
        nextDoublePairNumber = 1;
        history.length = 0;
        updateBoard();
        refreshLiveCalculation();
      });

      enterButton.addEventListener("click", recordRun);
      reverseRunButton.addEventListener("click", () => {
        if (!runEntries.length) return;
        runEntries.pop();
        renderRunListing();
      });
      eraseRunsButton.addEventListener("click", () => {
        if (!runEntries.length) return;
        runEntries.length = 0;
        renderRunListing();
      });

      targetButtons.forEach(button => button.addEventListener("click", () => {
        const color = button.dataset.color;
        if (targetColor === color) return;
        targetColor = color;
        updateBoard();
        refreshLiveCalculation();
      }));

      function getOutcome(startingCells) {
        const leftColor = startingCells[0];
        const rightColor = startingCells[4];
        const counts = { R: 0, B: 0, Y: 0 };
        startingCells.forEach(color => { counts[color] += 1; });

        if (leftColor === rightColor) {
          return {
            finalists: [leftColor, rightColor],
            winners: [leftColor],
            counts,
            tied: false,
            reason: `Both finalists are ${COLOR_NAMES[leftColor]}; matching colors win by default.`
          };
        }
        if (counts[leftColor] > counts[rightColor]) {
          return {
            finalists: [leftColor, rightColor],
            winners: [leftColor],
            counts,
            tied: false,
            reason: `${COLOR_NAMES[leftColor]} appears ${counts[leftColor]} times, compared with ${counts[rightColor]} for ${COLOR_NAMES[rightColor]}.`
          };
        }
        if (counts[rightColor] > counts[leftColor]) {
          return {
            finalists: [leftColor, rightColor],
            winners: [rightColor],
            counts,
            tied: false,
            reason: `${COLOR_NAMES[rightColor]} appears ${counts[rightColor]} times, compared with ${counts[leftColor]} for ${COLOR_NAMES[leftColor]}.`
          };
        }
        return {
          finalists: [leftColor, rightColor],
          winners: [leftColor, rightColor],
          counts,
          tied: true,
          reason: `Both finalist colors appear ${counts[leftColor]} times; either can win (50/50).`
        };
      }

      function finalistLocation(index) {
        return `Cell ${index + 1} (${LOCATION_NAMES[index]})`;
      }

      function analyzeCompletions(startingCells, pickedColor, doublePairStart = null) {
        const emptyIndices = startingCells.map((color, index) => color ? null : index).filter(index => index !== null);
        const hasDoublePair = Number.isInteger(doublePairStart) &&
          startingCells[doublePairStart] === null && startingCells[doublePairStart + 1] === null;
        // Skip only the paired neighbor; every other empty cell is explored as a separate single input.
        const decisionIndices = emptyIndices.filter(index => !hasDoublePair || index !== doublePairStart + 1);
        const routesByCell = new Map(emptyIndices.map(index => [index, {
          R: { total: 0, possible: 0, sole: 0, tied: 0 },
          B: { total: 0, possible: 0, sole: 0, tied: 0 },
          Y: { total: 0, possible: 0, sole: 0, tied: 0 }
        }]));
        const outcomesByCell = new Map(emptyIndices.map(index => [index, new Map()]));
        const totals = { total: 0, possible: 0, sole: 0, tied: 0 };
        let possibleExample = null;
        let soleExample = null;
        const working = startingCells.slice();

        function explore(position) {
          if (position === decisionIndices.length) {
            const outcome = getOutcome(working);
            const canWin = outcome.winners.includes(pickedColor);
            const winsAlone = outcome.winners.length === 1 && outcome.winners[0] === pickedColor;
            totals.total += 1;
            if (canWin) {
              totals.possible += 1;
              if (!possibleExample) possibleExample = { cells: working.slice(), tied: outcome.tied };
            }
            if (winsAlone) {
              totals.sole += 1;
              if (!soleExample) soleExample = { cells: working.slice(), tied: false };
            }
            if (outcome.tied && canWin) totals.tied += 1;

            emptyIndices.forEach(index => {
              const route = routesByCell.get(index)[working[index]];
              route.total += 1;
              if (canWin) route.possible += 1;
              if (winsAlone) route.sole += 1;
              if (outcome.tied && canWin) route.tied += 1;

              const otherCellsKey = emptyIndices.filter(otherIndex => otherIndex !== index).map(otherIndex => working[otherIndex]).join("");
              const outcomesForOtherCells = outcomesByCell.get(index);
              if (!outcomesForOtherCells.has(otherCellsKey)) outcomesForOtherCells.set(otherCellsKey, new Map());
              const outcomesByColor = outcomesForOtherCells.get(otherCellsKey);
              outcomesByColor.set(working[index], `${outcome.winners.slice().sort().join("")}:${outcome.tied ? "tie" : "sole"}`);
            });
            return;
          }

          const index = decisionIndices[position];
          ["R", "B", "Y"].forEach(color => {
            working[index] = color;
            if (hasDoublePair && index === doublePairStart) working[index + 1] = color;
            explore(position + 1);
          });
          working[index] = null;
          if (hasDoublePair && index === doublePairStart) working[index + 1] = null;
        }

        explore(0);
        const freeIndices = emptyIndices.filter(index => index !== 0 && index !== 4 && [...outcomesByCell.get(index).values()].every(outcomesByColor => {
          const signatures = ["R", "B", "Y"].map(color => outcomesByColor.get(color));
          return signatures[0] !== undefined && signatures.every(signature => signature === signatures[0]);
        }));
        return { emptyIndices, freeIndices, routesByCell, totals, example: soleExample || possibleExample };
      }

      function showFinalists(startingCells, analysis) {
        const finalists = document.getElementById("finalists");
        finalists.replaceChildren();
        const openCount = startingCells.filter(color => !color).length;
        [0, 4].forEach(cellIndex => {
          const color = startingCells[cellIndex];
          const card = document.createElement("article");
          card.className = "finalist";
          const label = document.createElement("div");
          label.className = "finalist-label";
          label.textContent = finalistLocation(cellIndex);
          const name = document.createElement("div");
          name.className = color ? `finalist-color color-${color}` : "finalist-color";
          name.textContent = color ? COLOR_NAMES[color] : "Unknown color";
          const count = document.createElement("div");
          count.className = "finalist-count";
          count.textContent = color
            ? `Known ${COLOR_NAMES[color]} count: ${startingCells.filter(cell => cell === color).length}; ${openCount} cell(s) still open.`
            : "This empty finalist can become Red, Blue, or Yellow.";
          card.append(label, name, count);
          finalists.append(card);
        });
      }

      function getRulePlan(analysis, pickedColor, startingCells = cells) {
        const first = startingCells[0];
        const fifth = startingCells[4];
        const bothFinalCellsWrong = first && first !== pickedColor && fifth && fifth !== pickedColor;
        if (bothFinalCellsWrong) return { type: "rerun", cells: null };

        if ((!first || first === pickedColor) && (!fifth || fifth === pickedColor)) {
          const plan = startingCells.slice();
          if (!plan[0]) plan[0] = pickedColor;
          if (!plan[4]) plan[4] = pickedColor;
          return { type: "matching-finalists", cells: plan };
        }

        let opponentColor = null;
        const plan = startingCells.slice();
        if ((!first || first === pickedColor) && fifth && fifth !== pickedColor) {
          opponentColor = fifth;
          if (!first) plan[0] = pickedColor;
        } else if (first && first !== pickedColor && (!fifth || fifth === pickedColor)) {
          opponentColor = first;
          if (!fifth) plan[4] = pickedColor;
        }

        if (opponentColor) {
          const targetCount = plan.filter(color => color === pickedColor).length;
          const opponentCount = plan.filter(color => color === opponentColor).length;
          const neededTargetCells = Math.max(0, opponentCount - targetCount + 1);
          const freeCells = new Set(analysis.freeIndices);
          const emptyIndices = plan.map((color, index) => (color || freeCells.has(index)) ? null : index).filter(index => index !== null);
          if (neededTargetCells > emptyIndices.length) {
            if (analysis.totals.tied > 0) {
              const tieExample = analysis.example.cells.slice();
              analysis.freeIndices.forEach(index => { tieExample[index] = null; });
              return { type: "tie-only", cells: tieExample, opponentColor };
            }
            return { type: "no-route", cells: null, opponentColor };
          }

          const safeThirdColor = ["R", "B", "Y"].find(color => color !== pickedColor && color !== opponentColor);
          const suggestedPlan = plan.slice();
          emptyIndices.forEach((index, position) => {
            suggestedPlan[index] = position < neededTargetCells ? pickedColor : safeThirdColor;
          });
          const securedGap = targetCount + neededTargetCells - opponentCount;
          const marginFreeCount = Math.max(0, securedGap - 1);
          const extraFreeCount = Math.max(0, marginFreeCount - freeCells.size);
          const extraFreeCandidates = emptyIndices.slice(neededTargetCells);
          const extraFreeIndices = extraFreeCandidates.slice(Math.max(0, extraFreeCandidates.length - extraFreeCount));
          extraFreeIndices.forEach(index => {
            suggestedPlan[index] = null;
            freeCells.add(index);
          });
          const actionableIndices = emptyIndices.filter(index => !freeCells.has(index));
          return {
            type: "domination",
            cells: suggestedPlan,
            opponentColor,
            safeThirdColor,
            neededTargetCells,
            actionableIndices,
            freeIndices: [...freeCells],
            securedGap,
            marginFreeCount,
            requiredFinalistIndex: !first ? 0 : !fifth ? 4 : null
          };
        }

        if (!analysis.example) return { type: "no-route", cells: null };
        const example = analysis.example.cells.slice();
        analysis.freeIndices.forEach(index => { example[index] = null; });
        return { type: "calculated", cells: example };
      }

      function getRouteCellState(analysis, pickedColor, rulePlan, index, color, doublePair = null) {
        const isBlank = cells[index] === null;
        const isNext = index === cells.indexOf(null);
        const isDouble = doubleInputCells.has(index);
        const isDoublePairMember = Boolean(doublePair && (index === doublePair.start || index === doublePair.start + 1));
        const isFreeDoublePair = isDoublePairMember && doublePair.options.length === 3;
        const isFreeByRule = isBlank && (isFreeDoublePair || (!isDoublePairMember && isFreeBySingleRoute(index, analysis, rulePlan)));
        const isActionable = rulePlan.type === "domination" && isBlank && rulePlan.actionableIndices.includes(index);
        const requiredTarget = isActionable && rulePlan.neededTargetCells > 0 && color === pickedColor;
        const options = !isBlank
          ? [cells[index]]
          : isDoublePairMember
            ? doublePair.options
          : isFreeByRule
            ? ["R", "B", "Y"]
            : isActionable && !requiredTarget && rulePlan.neededTargetCells < rulePlan.actionableIndices.length
              ? [pickedColor, rulePlan.safeThirdColor]
              : color
                ? [color]
                : ["R", "B", "Y"];
        // If all three colors are available, the cell is free by definition.
        const isFree = isBlank && (isFreeByRule || options.length === 3);
        const isRequired = isBlank && options.length === 1;
        const requiredFinalist = (rulePlan.type === "matching-finalists" || rulePlan.type === "domination") && isRequired && (index === 0 || index === 4);
        return { isBlank, isNext, isDouble, isDoublePairMember, isFree, isActionable, isRequired, requiredFinalist, options };
      }

      function isFreeBySingleRoute(index, analysis, rulePlan) {
        if (!rulePlan || rulePlan.type === "rerun" || rulePlan.type === "no-route") return false;
        return rulePlan.type === "matching-finalists"
          ? index !== 0 && index !== 4
          : (rulePlan.freeIndices || analysis.freeIndices).includes(index);
      }

      function showCompactRouteOutput(analysis, pickedColor, rulePlan, doublePair = null) {
        const grid = document.getElementById("routeOutputGrid");
        const note = document.getElementById("routeOutputNote");
        grid.replaceChildren();
        grid.classList.remove("is-rerun", "is-impossible", "is-tie", "is-guaranteed");
        const statusAnalysis = doublePair?.overallAnalysis || analysis;
        const completedFinalTie = Boolean(
          pickedColor &&
          cells.every(Boolean) &&
          cells[0] !== cells[4] &&
          (cells[0] === pickedColor || cells[4] === pickedColor) &&
          cells.filter(color => color === cells[0]).length === cells.filter(color => color === cells[4]).length
        );
        const tieOrLossOnly = Boolean(
          pickedColor &&
          statusAnalysis.totals.sole === 0 &&
          statusAnalysis.totals.tied > 0 &&
          statusAnalysis.totals.possible === statusAnalysis.totals.tied &&
          statusAnalysis.totals.total > statusAnalysis.totals.tied
        );
        if (pickedColor && rulePlan) {
          if (rulePlan.type === "rerun") grid.classList.add("is-rerun");
          else if (statusAnalysis.totals.possible === 0) grid.classList.add("is-impossible");
          else if (completedFinalTie || tieOrLossOnly) grid.classList.add("is-tie");
          else if (statusAnalysis.totals.sole === statusAnalysis.totals.total) grid.classList.add("is-guaranteed");
        }
        if (!pickedColor) {
          note.textContent = "Enter colors from your current run, then choose a target. Free means any color leaves the result unchanged.";
        } else if (!rulePlan.cells) {
          note.textContent = rulePlan.type === "rerun"
            ? "RERUN: neither finalist position (cell 1 or 5) matches your target color."
            : "These entered colors leave no route to your target. Change the bracket sequence and check again.";
        } else {
          note.textContent = doublePair
            ? doublePair.options.length === 3
              ? `Double is on: cells ${doublePair.start + 1} and ${doublePair.start + 2} are free as a pair. One color fills both; remaining cells use the single-input route below.`
              : `Double is on: cells ${doublePair.start + 1} and ${doublePair.start + 2} fill together. Suggested for both: ${doublePair.options.map(color => COLOR_NAMES[color]).join(" or ")}. Remaining cells use the single-input route below.`
            : "Grandmasters route guide. Free means any color is safe; ‘or’ lists the allowed choices.";
        }

        for (let index = 0; index < cells.length; index += 1) {
          const block = document.createElement("div");
          const label = document.createElement("span");
          label.className = "cell-label";
          label.textContent = LOCATION_NAMES[index].replace("Bracket ", "B");
          const value = document.createElement("strong");
          value.className = "cell-value";

          if (pickedColor && rulePlan.cells) {
            const state = getRouteCellState(analysis, pickedColor, rulePlan, index, rulePlan.cells[index], doublePair);
            const inputColorClass = state.isBlank ? "" : ` color-${cells[index]}`;
            const storedPairNumber = doublePairNumbers.get(index);
            const displayPairNumber = storedPairNumber ?? (state.isDoublePairMember ? (doublePair?.sequence ?? nextDoublePairNumber) : undefined);
            const isDoublePairStart = storedPairNumber !== undefined && doublePairNumbers.get(index - 1) !== storedPairNumber;
            block.className = `cell route-output-cell${state.isBlank ? " is-empty" : ""}${state.isFree ? " is-free" : ""}${state.isRequired ? " is-suggested" : ""}${state.isNext && !state.isDoublePairMember ? " is-next" : ""}${state.isDoublePairMember ? " is-double-next" : ""}${state.isDouble ? " is-double" : ""}${isDoublePairStart ? " is-double-pair-start" : ""}${inputColorClass}`;
            if (displayPairNumber !== undefined) block.dataset.doubleSequence = String(displayPairNumber);
            if (state.isFree) {
              value.textContent = "Free";
            } else {
              state.options.forEach((option, optionIndex) => {
                if (optionIndex) value.append(document.createTextNode(" or "));
                const optionLabel = document.createElement("span");
                optionLabel.className = `route-option color-${option}`;
                optionLabel.textContent = COLOR_NAMES[option];
                value.append(optionLabel);
              });
            }
            const pairDescription = displayPairNumber !== undefined ? `, double input pair ${displayPairNumber}` : "";
            block.setAttribute("aria-label", `Cell ${index + 1}, ${LOCATION_NAMES[index]}, route: ${state.isFree ? "Free, any color" : state.options.map(option => COLOR_NAMES[option]).join(" or ")}${pairDescription}`);
          } else {
            const isNext = index === cells.indexOf(null);
            const isDouble = doubleInputCells.has(index);
            const isDoubleNext = Boolean(doublePair && index >= doublePair.start && index <= doublePair.start + 1);
            const storedPairNumber = doublePairNumbers.get(index);
            const displayPairNumber = isDoubleNext ? (doublePair?.sequence ?? nextDoublePairNumber) : storedPairNumber;
            const isDoublePairStart = storedPairNumber !== undefined && doublePairNumbers.get(index - 1) !== storedPairNumber;
            const inputColor = cells[index];
            block.className = `cell route-output-cell${inputColor ? ` color-${inputColor}` : " is-empty"}${isNext && !isDoubleNext ? " is-next" : ""}${isDoubleNext ? " is-double-next" : ""}${isDouble ? " is-double" : ""}${isDoublePairStart ? " is-double-pair-start" : ""}`;
            if (displayPairNumber !== undefined) block.dataset.doubleSequence = String(displayPairNumber);
            value.textContent = inputColor ? COLOR_NAMES[inputColor] : "—";
            const pairDescription = displayPairNumber !== undefined ? `, double input pair ${displayPairNumber}` : "";
            block.setAttribute("aria-label", `Cell ${index + 1}, ${LOCATION_NAMES[index]}, ${inputColor ? COLOR_NAMES[inputColor] : "empty"}${rulePlan ? "; route not available" : "; no winner selected"}${pairDescription}`);
          }

          block.append(label, value);
          grid.append(block);
        }
      }

      function showRouteExample(analysis, pickedColor, rulePlan, doublePair = null) {
        const routeSummary = document.getElementById("routeSummary");
        const routeBoard = document.getElementById("routeBoard");
        routeBoard.replaceChildren();
        if (rulePlan.type === "rerun") {
          routeSummary.textContent = `Rerun this color setup: neither finalist position (cell 1 or 5) matches ${COLOR_NAMES[pickedColor]}, so it cannot win this bracket.`;
          colorizeNames(routeSummary, routeSummary.textContent);
          return;
        }
        if (!rulePlan.cells) {
          routeSummary.textContent = `No completion of the open cells lets ${COLOR_NAMES[pickedColor]} win with this sequence. Change the entered bracket colors and check again.`;
          if (doublePair) routeSummary.textContent += ` With Double on, cells ${doublePair.start + 1} and ${doublePair.start + 2} must share a color, and no shared choice works.`;
          colorizeNames(routeSummary, routeSummary.textContent);
          return;
        }

        if (rulePlan.type === "matching-finalists") {
          routeSummary.textContent = `Set any open finalist positions (cells 1 and 5) to ${COLOR_NAMES[pickedColor]}. Matching finalists win automatically, so all other open cells are free.`;
        } else if (rulePlan.type === "domination") {
          const extraCells = rulePlan.neededTargetCells;
          const actionableCount = rulePlan.actionableIndices.length;
          const finalistInstruction = rulePlan.requiredFinalistIndex === null
            ? ""
            : `Set cell ${rulePlan.requiredFinalistIndex + 1} to ${COLOR_NAMES[pickedColor]}. `;
          if (extraCells === 0 && actionableCount === 0 && analysis.emptyIndices.length > 0) {
            routeSummary.textContent = `${finalistInstruction}${COLOR_NAMES[pickedColor]} already leads ${COLOR_NAMES[rulePlan.opponentColor]} by ${rulePlan.securedGap} Tier 0 cells, so every remaining cell is free.`;
          } else if (extraCells === 0) {
            routeSummary.textContent = `${finalistInstruction}${COLOR_NAMES[pickedColor]} already has the needed lead over ${COLOR_NAMES[rulePlan.opponentColor]}. In other active cells, choose ${COLOR_NAMES[pickedColor]} or ${COLOR_NAMES[rulePlan.safeThirdColor]}; avoid ${COLOR_NAMES[rulePlan.opponentColor]}.`;
          } else if (extraCells === actionableCount) {
            routeSummary.textContent = `Choose ${COLOR_NAMES[pickedColor]} in all ${actionableCount} active cells to build a +1 lead over ${COLOR_NAMES[rulePlan.opponentColor]}.`;
          } else {
            routeSummary.textContent = `Choose ${COLOR_NAMES[pickedColor]} in at least ${extraCells} of the ${actionableCount} active cells. In the others, choose ${COLOR_NAMES[pickedColor]} or ${COLOR_NAMES[rulePlan.safeThirdColor]}; avoid ${COLOR_NAMES[rulePlan.opponentColor]}.`;
          }
          const freeCells = rulePlan.freeIndices.filter(index => rulePlan.cells[index] === null).map(index => `Cell ${index + 1}`);
          const freeNote = freeCells.length ? ` ${freeCells.join(" and ")} are free; any color leaves the result unchanged.` : "";
          routeSummary.textContent += freeNote;
        } else if (rulePlan.type === "tie-only") {
          const freeCells = analysis.freeIndices.filter(index => rulePlan.cells[index] === null).map(index => `Cell ${index + 1}`);
          const freeNote = freeCells.length ? ` ${freeCells.join(" and ")} are free; any color leaves the outcome unchanged.` : "";
          routeSummary.textContent = `No completion gives ${COLOR_NAMES[pickedColor]} a +1 lead over ${COLOR_NAMES[rulePlan.opponentColor]}. This setup can only reach a 50/50 final; use the cell choices to see which inputs keep that tie possible.${freeNote}`;
        } else if (analysis.emptyIndices.length) {
          const freeCells = analysis.freeIndices.filter(index => rulePlan.cells[index] === null).map(index => `Cell ${index + 1}`);
          const freeNote = freeCells.length ? ` ${freeCells.join(" and ")} are free; any color leaves the outcome unchanged.` : "";
          routeSummary.textContent = `This is one complete bracket setup where ${COLOR_NAMES[pickedColor]} wins. Use the choices below to see other colors that still work.${freeNote}`;
        } else {
          routeSummary.textContent = `The current complete setup ${analysis.totals.sole > 0 ? `makes ${COLOR_NAMES[pickedColor]} the winner` : `ends in a 50/50 tie that includes ${COLOR_NAMES[pickedColor]}`}.`;
        }
        if (doublePair) {
          const pairChoices = doublePair.options.map(color => COLOR_NAMES[color]).join(" or ");
          routeSummary.textContent += doublePair.options.length === 3
            ? ` Double input cells ${doublePair.start + 1} and ${doublePair.start + 2} are free as a pair; one color fills both. Remaining empty cells use single-input advice.`
            : ` Double input fills cells ${doublePair.start + 1} and ${doublePair.start + 2} together. Strongest pair choices: ${pairChoices}; the route below follows ${COLOR_NAMES[doublePair.recommendedColor]}. Remaining empty cells use single-input advice.`;
        }
        colorizeNames(routeSummary, routeSummary.textContent);

        rulePlan.cells.forEach((color, index) => {
          const card = document.createElement("div");
          const { isBlank, isNext, isDouble, isDoublePairMember, isFree, isActionable, isRequired, requiredFinalist, options } = getRouteCellState(analysis, pickedColor, rulePlan, index, color, doublePair);
          card.className = `route-cell${isBlank ? " is-empty" : ""}${isRequired ? " is-suggested" : ""}${isFree ? " is-free" : ""}${isNext ? " is-next" : ""}${isDouble ? " is-double" : ""}`;
          const label = document.createElement("span");
          label.className = "route-cell-label";
          label.textContent = `Cell ${index + 1} · ${LOCATION_NAMES[index]}`;
          const value = document.createElement("strong");
          value.className = "route-cell-value";
          if (options.length === 3) {
            value.textContent = "Free";
          } else {
            options.forEach((option, optionIndex) => {
              if (optionIndex) value.append(document.createTextNode(" or "));
              const optionLabel = document.createElement("span");
              optionLabel.className = `route-option color-${option}`;
              optionLabel.textContent = COLOR_NAMES[option];
              value.append(optionLabel);
            });
          }
          const tag = document.createElement("span");
          tag.className = "route-cell-tag";
          tag.textContent = !isBlank ? "Already entered" : isDoublePairMember && isFree ? "Free pair · same color" : isDoublePairMember ? "Same color · Double input" : isFree ? "Free choice" : requiredFinalist ? "Set this finalist" : isActionable && isRequired ? "Required for +1" : isActionable && options.length > 1 ? "Allowed choices" : isRequired ? "Suggested fill" : "Free choice";
          card.append(label, value, tag);
          routeBoard.append(card);
        });
      }

      function getCellFiveOptionalRule(pickedColor, currentCells) {
        const firstFour = currentCells.slice(0, 4);
        if (firstFour[0] !== pickedColor) return null;
        const allColors = ["R", "B", "Y"];
        if (firstFour.every(color => color === pickedColor)) {
          return { type: "all", colors: allColors, reason: "cells 1–4 all match target" };
        }
        if (firstFour.slice(0, 3).every(color => color === pickedColor) && firstFour[3] === null) {
          return { type: "all", colors: allColors, reason: "cell 4 can still match target" };
        }
        const targetCount = firstFour.filter(color => color === pickedColor).length;
        const otherColors = [...new Set(firstFour.filter(color => color && color !== pickedColor))];
        if (firstFour.every(Boolean) && targetCount === 3 && otherColors.length === 1) {
          const thirdColor = allColors.find(color => color !== pickedColor && color !== otherColors[0]);
          return { type: "limited", colors: [pickedColor, thirdColor], otherColor: otherColors[0], thirdColor };
        }
        return null;
      }

      function showCellChoices(analysis, pickedColor, rulePlan, doublePair = null) {
        const note = document.getElementById("cellChoicesNote");
        const grid = document.getElementById("cellRoutes");
        const section = document.getElementById("cellChoicesSection");
        grid.replaceChildren();
        const calculationCells = doublePair?.simulatedCells || cells;
        const optionalFifthRule = getCellFiveOptionalRule(pickedColor, calculationCells);
        if (rulePlan.type === "rerun") {
          section.hidden = true;
          note.textContent = "";
          return;
        }
        section.hidden = false;
        if (!analysis.emptyIndices.length) {
          note.textContent = doublePair
            ? doublePair.options.length === 3
              ? `Cells ${doublePair.start + 1} and ${doublePair.start + 2} are free as a pair; one color fills both. No single-input choices remain afterward.`
              : "The suggested double pair fills the final two cells, so no single-input choices remain afterward."
            : "All eight cells are defined, so there are no open cell choices to compare.";
          return;
        }

        if (optionalFifthRule?.type === "all") {
          note.textContent = `Cell 5 is optional: ${optionalFifthRule.reason}. All three colors are allowed there.`;
        } else if (optionalFifthRule?.type === "limited") {
          note.textContent = `Cell 5 may be ${COLOR_NAMES[pickedColor]} or ${COLOR_NAMES[optionalFifthRule.thirdColor]}; avoid ${COLOR_NAMES[optionalFifthRule.otherColor]}.`;
        } else if (rulePlan.type === "matching-finalists") {
          note.textContent = `Set any missing finalist cells to ${COLOR_NAMES[pickedColor]}; all other empty cells are free.`;
        } else {
          const denominator = analysis.routesByCell.get(analysis.emptyIndices[0]).R.total;
          note.textContent = `For your ${COLOR_NAMES[pickedColor]} target, each color shows completions where it can win / wins alone. Free means any color leaves the bracket result unchanged. Counts cover ${denominator} possible completions.`;
        }
        if (doublePair) note.textContent += doublePair.options.length === 3
          ? ` Cells ${doublePair.start + 1} and ${doublePair.start + 2} are free as a pair; one color fills both.`
          : ` Double links cells ${doublePair.start + 1} and ${doublePair.start + 2}; both take the same color.`;
        const freeRuleActive = (calculationCells[0] === pickedColor) !== (calculationCells[4] === pickedColor);

        [[0, 1, 2, 3], [4, 5, 6, 7]].forEach((cellIndices, groupIndex) => {
          const openCells = cellIndices.filter(index => analysis.routesByCell.has(index));
          if (!openCells.length) return;

          const wrapper = document.createElement("div");
          wrapper.className = "choice-table-wrap";
          const table = document.createElement("table");
          table.className = "choice-table";
          const caption = document.createElement("caption");
          caption.textContent = groupIndex === 0 ? "Cells 1–4" : "Cells 5–8";
          table.append(caption);

          const head = document.createElement("thead");
          const headerRow = document.createElement("tr");
          const cellHeader = document.createElement("th");
          cellHeader.scope = "col";
          cellHeader.textContent = "Cell";
          headerRow.append(cellHeader);
          ["R", "B", "Y"].forEach(color => {
            const header = document.createElement("th");
            header.scope = "col";
            header.className = `choice-color-${color}`;
            header.textContent = COLOR_NAMES[color];
            headerRow.append(header);
          });
          head.append(headerRow);
          table.append(head);

          const body = document.createElement("tbody");
          openCells.forEach(index => {
            const row = document.createElement("tr");
            const isDoublePairMember = Boolean(doublePair && (index === doublePair.start || index === doublePair.start + 1));
            const isFreeDoublePair = isDoublePairMember && doublePair.options.length === 3;
            const isFreeSingleCell = rulePlan.type === "matching-finalists"
              ? index !== 0 && index !== 4
              : rulePlan.type === "domination"
                ? rulePlan.freeIndices.includes(index)
                : freeRuleActive && analysis.freeIndices.includes(index);
            const isFree = isFreeDoublePair || (!isDoublePairMember && isFreeSingleCell);
            const optionalFifth = index === 4 && calculationCells[4] === null && optionalFifthRule;
            const mustFifth = index === 4 && calculationCells[4] === null && calculationCells[0] !== null && calculationCells[0] !== pickedColor &&
              rulePlan.type === "domination" && rulePlan.cells?.[4] === pickedColor;
            const label = document.createElement("th");
            label.scope = "row";
            label.textContent = `Cell ${index + 1}`;
            const position = document.createElement("small");
            position.className = "choice-cell-position";
            position.textContent = LOCATION_NAMES[index].replace("Bracket ", "B");
            label.append(position);
            row.append(label);

            ["R", "B", "Y"].forEach(color => {
              const route = analysis.routesByCell.get(index)[color];
              const canWin = route.possible > 0;
              const isSafe = canWin && route.sole === route.total;
              const tieOnly = canWin && route.sole === 0 && route.tied > 0;
              const requiredFinalist = rulePlan.type === "matching-finalists" &&
                cells[index] === null && rulePlan.cells[index] === pickedColor && (index === 0 || index === 4);
              let status;
              let statusClass;
              let detailText;
              if (isFree) {
                status = "FREE";
                statusClass = "free";
                detailText = "same outcome";
              } else if (optionalFifth) {
                if (optionalFifth.colors.includes(color)) {
                  status = "OPTIONAL";
                  statusClass = "optional";
                  detailText = optionalFifth.reason || "early target lead";
                } else {
                  status = "AVOID";
                  statusClass = "avoid";
                  detailText = "existing competing color";
                }
              } else if (mustFifth) {
                status = color === pickedColor ? "MUST" : "AVOID";
                statusClass = color === pickedColor ? "go" : "avoid";
                detailText = color === pickedColor ? "cell 1 differs from target" : "finalist must match target";
              } else if (requiredFinalist) {
                status = color === pickedColor ? "REQUIRED" : "AVOID";
                statusClass = color === pickedColor ? "go" : "avoid";
                detailText = "finalist must match your pick";
              } else if (!canWin) {
                status = "AVOID";
                statusClass = "avoid";
                detailText = `${route.possible} / ${route.sole}`;
              } else if (index < 7 && rulePlan.type === "domination" && color === rulePlan.opponentColor) {
                const freeCellsRemaining = (rulePlan.freeIndices || []).filter(freeIndex => cells[freeIndex] === null).length;
                const enoughFreeCells = freeCellsRemaining >= 2;
                status = enoughFreeCells ? "RECOMMENDED" : "NOT RECOMMENDED";
                statusClass = enoughFreeCells ? "recommended" : "not-recommended";
                detailText = enoughFreeCells
                  ? `${freeCellsRemaining} free cells remain`
                  : `At least 2 free cells needed; ${freeCellsRemaining} remain`;
              } else {
                status = isSafe ? "SAFE" : tieOnly ? "TIE ONLY" : canWin ? "GO FOR" : "AVOID";
                statusClass = isSafe ? "safe" : tieOnly ? "tie" : canWin ? "go" : "avoid";
                detailText = `${route.possible} / ${route.sole}`;
              }
              const cell = document.createElement("td");
              const statusText = document.createElement("strong");
              statusText.className = `choice-status ${statusClass}`;
              statusText.textContent = status;
              const count = document.createElement("span");
              count.className = "choice-count";
              count.textContent = detailText;
              cell.append(statusText, count);
              row.append(cell);
            });
            body.append(row);
          });
          table.append(body);
          wrapper.append(table);
          grid.append(wrapper);
        });
      }

      function displayDecision(analysis, pickedColor, rulePlan) {
        const decisionPanel = document.getElementById("decisionPanel");
        const decisionTitle = document.getElementById("decisionTitle");
        const decisionAdvice = document.getElementById("decisionAdvice");
        const systemOutcome = document.getElementById("systemOutcome");
        let mode;
        let title;
        let advice;

        if (rulePlan.type === "rerun") {
          mode = "rerun";
          title = "RERUN";
          advice = `Neither finalist position (cell 1 or 5) matches ${COLOR_NAMES[pickedColor]}, so it cannot win this bracket. Change the sequence to rerun the setup.`;
        } else if (analysis.totals.sole === analysis.totals.total) {
          mode = "select";
          title = `GUARANTEED · ${COLOR_NAMES[pickedColor]} wins`;
          advice = `Your target color wins outright in every possible completion of the open cells.`;
        } else if (analysis.totals.possible === 0) {
          mode = "avoid";
          title = `NOT POSSIBLE · ${COLOR_NAMES[pickedColor]} cannot win`;
          advice = "No choices for the open cells let your target win with this bracket sequence. Change the entered colors and check again.";
        } else if (analysis.totals.sole === 0 && analysis.totals.tied > 0) {
          mode = "possible";
          title = `POSSIBLE · ${COLOR_NAMES[pickedColor]} only reaches a 50/50 tie`;
          advice = "This setup can only reach a 50/50 final. Your target can still win the tie, but it cannot secure a lead.";
        } else if (analysis.totals.possible === analysis.totals.total) {
          mode = "possible";
          title = `POSSIBLE · ${COLOR_NAMES[pickedColor]} stays in contention`;
          advice = "Your target stays in contention for every completion, but at least one outcome is a tie rather than a sole win.";
        } else {
          mode = "possible";
          title = `POSSIBLE · ${COLOR_NAMES[pickedColor]} has a winning route`;
          advice = `${COLOR_NAMES[pickedColor]} has a winning route for some open-cell choices. Follow the suggested setup; other choices may lose or tie.`;
        }

        decisionPanel.className = `decision is-${mode}`;
        decisionTitle.textContent = title;
        decisionAdvice.textContent = advice;
        systemOutcome.innerHTML = `<strong>Across ${analysis.totals.total} possible completions:</strong> ${analysis.totals.sole} make ${COLOR_NAMES[pickedColor]} win outright, ${analysis.totals.tied} end in a 50/50 tie, and ${analysis.totals.total - analysis.totals.possible} do not let it win.`;
      }

      function getRecordableRunStatus(analysis, rulePlan) {
        if (!targetColor || !analysis || !rulePlan) return null;
        if (rulePlan.type === "rerun") return "rerun";
        if (analysis.totals.total > 0 && analysis.totals.sole === analysis.totals.total) return "guaranteed";
        if (analysis.totals.possible === 0) return "not-possible";
        if (analysis.totals.sole === 0 && analysis.totals.tied > 0) return "tied";
        return null;
      }

      function updateEnterButton(status) {
        const listIsFull = runEntries.length >= MAX_RUNS;
        enterButton.disabled = !status || listIsFull;
        enterButton.title = listIsFull
          ? `The listing is full (${MAX_RUNS} runs).`
          : status
            ? `Record this ${status.replace(/-/g, " ")} outcome and clear the inputs.`
            : "Enter is available for a guaranteed, tied, not possible, or rerun outcome.";
      }

      function getRecordedOutcome(status, rulePlan) {
        const counts = { R: 0, B: 0, Y: 0 };
        cells.forEach(color => { if (color) counts[color] += 1; });
        const finalists = [cells[0], cells[4]];
        if (status === "rerun" && finalists.every(color => color && color !== targetColor)) {
          const winners = finalists[0] === finalists[1] ? [finalists[0]] : finalists;
          return { finalists, winners, tied: false, switchable: winners.length === 2, counts };
        }
        if (cells.every(Boolean)) {
          const outcome = getOutcome(cells);
          return { ...outcome, switchable: outcome.tied };
        }
        if (status === "guaranteed") return { winners: [targetColor], tied: false, counts };
        if (status === "tied") {
          const winners = [targetColor, rulePlan.opponentColor].filter((color, index, all) => color && all.indexOf(color) === index);
          return { winners, tied: true, switchable: winners.length === 2, counts };
        }
        if (status === "not-possible" && rulePlan.opponentColor) {
          return { winners: [rulePlan.opponentColor], tied: false, counts };
        }
        return { winners: [], tied: false, counts, finalists: [cells[0], cells[4]] };
      }

      function renderRunListing() {
        runListingCount.textContent = `${runEntries.length} / ${MAX_RUNS} runs${runEntries.length >= MAX_RUNS ? " · list full" : ""}`;
        const hasSavedRuns = runEntries.length > 0;
        reverseRunButton.disabled = !hasSavedRuns;
        eraseRunsButton.disabled = !hasSavedRuns;
        runListingBody.replaceChildren();
        runTallySummary.replaceChildren();

        const wins = { R: 0, B: 0, Y: 0 };
        runEntries.forEach(entry => {
          if (entry.actualSelection) wins[entry.actualSelection] += 1;
        });

        ["R", "B", "Y"].forEach(color => {
          const tally = document.createElement("div");
          tally.className = `run-tally-card color-${color}`;
          const label = document.createElement("span");
          label.textContent = `${COLOR_NAMES[color]} wins`;
          const count = document.createElement("strong");
          count.textContent = wins[color] > 5 ? `5 (+${wins[color] - 5})` : String(wins[color]);
          tally.append(label, count);
          runTallySummary.append(tally);
        });

        if (!runEntries.length) {
          const emptyRow = document.createElement("tr");
          const emptyCell = document.createElement("td");
          emptyCell.className = "run-empty-row";
          emptyCell.colSpan = 6;
          emptyCell.textContent = "No runs listed yet.";
          emptyRow.append(emptyCell);
          runListingBody.append(emptyRow);
          updateEnterButton(currentRunAssessment?.status || null);
          return;
        }

        runEntries.forEach((entry, index) => {
          const row = document.createElement("tr");
          const sequenceCell = document.createElement("td");
          sequenceCell.textContent = String(index + 1);
          row.append(sequenceCell);

          const targetCell = document.createElement("td");
          const target = document.createElement("span");
          target.className = `run-target color-${entry.targetColor}`;
          target.textContent = COLOR_NAMES[entry.targetColor];
          targetCell.append(target);
          row.append(targetCell);

          const actualCell = document.createElement("td");
          const actualWrap = document.createElement("div");
          actualWrap.className = "run-actual-cell";
          if (entry.actualSelection) {
            const actual = document.createElement("span");
            actual.className = `run-actual color-${entry.actualSelection}`;
            actual.textContent = COLOR_NAMES[entry.actualSelection];
            actualWrap.append(actual);
            if (entry.outcome.switchable && entry.outcome.winners.length === 2) {
              const switchButton = document.createElement("button");
              const otherWinner = entry.outcome.winners.find(color => color !== entry.actualSelection);
              switchButton.className = "run-tie-switch";
              switchButton.type = "button";
              switchButton.textContent = "Switch";
              switchButton.title = `Switch this run winner to ${COLOR_NAMES[otherWinner]}`;
              switchButton.setAttribute("aria-label", `Switch run ${index + 1} winner from ${COLOR_NAMES[entry.actualSelection]} to ${COLOR_NAMES[otherWinner]}`);
              switchButton.addEventListener("click", () => {
                entry.actualSelection = otherWinner;
                renderRunListing();
              });
              actualWrap.append(switchButton);
            }
          } else {
            actualWrap.textContent = "—";
          }
          actualCell.append(actualWrap);
          row.append(actualCell);

          const cellsCell = document.createElement("td");
          const sequence = document.createElement("div");
          sequence.className = "run-color-sequence";
          sequence.setAttribute("aria-label", `Cell sequence: ${entry.cells.map(color => color ? COLOR_NAMES[color] : "unknown").join(", ")}`);
          const pairNumbers = new Map(entry.doublePairNumbers || []);
          entry.cells.forEach((color, cellIndex) => {
            const chip = document.createElement("span");
            chip.className = color ? `run-color-chip color-${color}` : "run-color-chip is-unknown";
            chip.textContent = color || "?";
            const pairNumber = pairNumbers.get(cellIndex);
            if (pairNumber !== undefined) {
              chip.classList.add("is-double");
              chip.dataset.doubleSequence = String(pairNumber);
            }
            chip.title = `${color ? COLOR_NAMES[color] : "Not entered"}${pairNumber !== undefined ? ` · Double input pair ${pairNumber}` : ""}`;
            sequence.append(chip);
          });
          cellsCell.append(sequence);
          row.append(cellsCell);

          const tallyCell = document.createElement("td");
          const cellTally = document.createElement("div");
          cellTally.className = "run-cell-tally";
          ["R", "B", "Y"].forEach(color => {
            const count = document.createElement("span");
            count.className = `run-cell-count color-${color}`;
            count.textContent = `${color} ${entry.tally[color]}`;
            count.title = `${COLOR_NAMES[color]} cells entered: ${entry.tally[color]}`;
            cellTally.append(count);
          });
          tallyCell.append(cellTally);
          row.append(tallyCell);

          const resultCell = document.createElement("td");
          const result = document.createElement("div");
          result.className = "run-result";
          const status = document.createElement("strong");
          status.className = `run-status ${entry.status}`;
          status.textContent = entry.status.replace(/-/g, " ").toUpperCase();
          result.append(status);
          resultCell.append(result);
          row.append(resultCell);
          runListingBody.append(row);
        });
        updateEnterButton(currentRunAssessment?.status || null);
      }

      function recordRun() {
        if (enterButton.disabled || !currentRunAssessment || runEntries.length >= MAX_RUNS) return;
        const { rulePlan, status } = currentRunAssessment;
        if (!status) return;
        const tally = { R: 0, B: 0, Y: 0 };
        cells.forEach(color => { if (color) tally[color] += 1; });
        const outcome = getRecordedOutcome(status, rulePlan);
        const actualSelection = outcome.winners.length
          ? outcome.winners[Math.floor(Math.random() * outcome.winners.length)]
          : null;

        runEntries.push({
          targetColor,
          cells: cells.slice(),
          doublePairNumbers: [...doublePairNumbers.entries()],
          status,
          tally,
          outcome,
          actualSelection
        });
        renderRunListing();

        cells.fill(null);
        doubleEntry = false;
        doubleInputCells.clear();
        doublePairNumbers.clear();
        nextDoublePairNumber = 1;
        history.length = 0;
        targetColor = null;
        updateBoard();
        refreshLiveCalculation();
      }

      function refreshLiveCalculation() {
        if (!targetColor) {
          currentRunAssessment = null;
          const nextCell = cells.indexOf(null);
          const previewDoublePair = doubleEntry && nextCell >= 0 && nextCell < cells.length - 1 && cells[nextCell + 1] === null
            ? { start: nextCell }
            : null;
          showCompactRouteOutput(null, null, null, previewDoublePair);
          resultsPanel.hidden = true;
          updateEnterButton(null);
          return;
        }
        const nextCell = cells.indexOf(null);
        const doublePairStart = doubleEntry && nextCell >= 0 && nextCell < cells.length - 1 && cells[nextCell + 1] === null
          ? nextCell
          : null;
        const pairAnalysis = analyzeCompletions(cells, targetColor, doublePairStart);
        let analysis = pairAnalysis;
        let rulePlan = getRulePlan(pairAnalysis, targetColor);
        let doublePair = null;
        if (doublePairStart !== null) {
          const singleRouteAnalysis = analyzeCompletions(cells, targetColor);
          const singleRoutePlan = getRulePlan(singleRouteAnalysis, targetColor);
          const pairAlreadyFree = singleRoutePlan.type !== "rerun" && singleRoutePlan.type !== "no-route" &&
            [doublePairStart, doublePairStart + 1].every(index => isFreeBySingleRoute(index, singleRouteAnalysis, singleRoutePlan));

          if (pairAlreadyFree) {
            doublePair = {
              start: doublePairStart,
              options: ["R", "B", "Y"],
              recommendedColor: null,
              overallAnalysis: pairAnalysis
            };
            rulePlan = singleRoutePlan;
          } else {
            const pairCandidates = ["R", "B", "Y"].map(color => {
              const simulatedCells = cells.slice();
              simulatedCells[doublePairStart] = color;
              simulatedCells[doublePairStart + 1] = color;
              const candidateAnalysis = analyzeCompletions(simulatedCells, targetColor);
              const candidatePlan = getRulePlan(candidateAnalysis, targetColor, simulatedCells);
              return { color, simulatedCells, analysis: candidateAnalysis, plan: candidatePlan };
            }).filter(candidate => candidate.plan.type !== "rerun" && candidate.analysis.totals.possible > 0)
              .sort((left, right) =>
                right.analysis.totals.sole - left.analysis.totals.sole ||
                right.analysis.totals.possible - left.analysis.totals.possible ||
                Number(right.color === targetColor) - Number(left.color === targetColor)
              );
            const bestCandidate = pairCandidates[0] || null;
            const options = bestCandidate
              ? pairCandidates
                .filter(candidate =>
                  candidate.analysis.totals.sole === bestCandidate.analysis.totals.sole &&
                  candidate.analysis.totals.possible === bestCandidate.analysis.totals.possible
                )
                .map(candidate => candidate.color)
              : [];
            const recommended = bestCandidate;
            const recommendedColor = recommended?.color || null;
            doublePair = { start: doublePairStart, options, recommendedColor, overallAnalysis: pairAnalysis };
            if (rulePlan.type !== "rerun") {
              if (recommended) {
                doublePair.simulatedCells = recommended.simulatedCells;
                analysis = recommended.analysis;
                rulePlan = recommended.plan;
              } else {
                rulePlan = { type: "no-route", cells: null };
              }
            }
          }
        }
        showCompactRouteOutput(analysis, targetColor, rulePlan, doublePair);
        const doubleSummary = doublePair ? ` · Double on: cells ${doublePair.start + 1}–${doublePair.start + 2} paired` : "";
        const actualEmptyCount = cells.filter(color => !color).length;
        document.getElementById("inputSummary").textContent = `Grandmasters cells: ${cells.map(color => color || "?").join(" ")} · Target: ${COLOR_NAMES[targetColor]} · ${actualEmptyCount} open${doubleSummary}`;
        const decisionAnalysis = doublePair?.overallAnalysis || analysis;
        displayDecision(decisionAnalysis, targetColor, rulePlan);
        showRouteExample(analysis, targetColor, rulePlan, doublePair);
        showCellChoices(analysis, targetColor, rulePlan, doublePair);
        showFinalists(cells, analysis);
        resultsPanel.hidden = false;
        const recordableStatus = getRecordableRunStatus(decisionAnalysis, rulePlan);
        currentRunAssessment = recordableStatus ? { rulePlan, status: recordableStatus } : null;
        updateEnterButton(recordableStatus);
      }

      updateBoard();
      renderRunListing();
      refreshLiveCalculation();
    })();
