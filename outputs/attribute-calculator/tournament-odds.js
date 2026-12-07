(() => {
      const COLORS = ["R", "B", "Y"];
      const ATTRIBUTES = ["S", "E", "P", "G", "W", "X"];
      const COLOR_NAMES = { R: "Red", B: "Blue", Y: "Yellow" };
      const ATTRIBUTE_NAMES = {
        S: "Speed",
        E: "Endurance",
        P: "Power",
        G: "Guts",
        W: "Wit",
        X: "Skill"
      };
      const holderGrid = document.getElementById("holderGrid");
      const extraHolderGrid = document.getElementById("extraHolderGrid");
      const sixBlockGrid = document.getElementById("sixBlockGrid");
      const fourBoxGrid = document.getElementById("fourBoxGrid");
      const twoBoxGrid = document.getElementById("twoBoxGrid");
      const message = document.getElementById("formMessage");
      const resultsPanel = document.getElementById("resultsPanel");

      function clearPreviousCalculation() {
        resultsPanel.hidden = true;
        message.hidden = true;
        message.replaceChildren();
        [holderGrid, extraHolderGrid, fourBoxGrid, twoBoxGrid].forEach(grid => {
          grid.querySelectorAll("input").forEach(input => input.removeAttribute("aria-invalid"));
        });
        sixBlockGrid.querySelectorAll(".layer-block").forEach(block => {
          block.querySelector(".layer-block-value").textContent = "—";
          block.style.removeProperty("border-color");
          block.style.removeProperty("box-shadow");
          block.setAttribute("aria-label", `${ATTRIBUTE_NAMES[block.dataset.attribute]} points: not processed`);
        });
      }

      function buildHolderRow(container, idPrefix, accessiblePrefix, clearResultOnEdit, showLabels = true, count = 8) {
        for (let index = 0; index < count; index += 1) {
          const bracket = Math.floor(index / 2) + 1;
          const side = index % 2 === 0 ? "L" : "R";
          const label = document.createElement("label");
          label.className = "holder";
          if (showLabels) label.innerHTML = `<span class="holder-label">B${bracket} · ${side}</span>`;

          const input = document.createElement("input");
          input.className = "holder-input";
          input.type = "text";
          input.id = `${idPrefix}-${index + 1}`;
          input.name = `${idPrefix}-${index + 1}`;
          input.size = 1;
          input.maxLength = 1;
          input.inputMode = "text";
          input.autocomplete = "off";
          input.autocapitalize = "characters";
          input.spellcheck = false;
          input.setAttribute("aria-label", showLabels
            ? `${accessiblePrefix}, bracket ${bracket}, ${side === "L" ? "left" : "right"} cell`
            : `${accessiblePrefix}, box ${index + 1}`);
          input.addEventListener("focus", () => input.select());
          input.addEventListener("input", () => {
            input.value = input.value.toUpperCase();
            if (clearResultOnEdit) clearPreviousCalculation();
            if (input.value.length === 1 && index < count - 1) {
              container.querySelector(`#${idPrefix}-${index + 2}`).focus();
            }
          });
          input.addEventListener("keydown", event => {
            if (event.key === "Backspace" || event.key === "Delete") {
              event.preventDefault();
              if (input.value.length > 0) {
                input.value = "";
                if (clearResultOnEdit) clearPreviousCalculation();
              }
              if (index > 0) {
                const previous = container.querySelector(`#${idPrefix}-${index}`);
                previous.focus();
                previous.select();
              }
            } else if (event.key === "ArrowLeft" && index > 0) {
              event.preventDefault();
              container.querySelector(`#${idPrefix}-${index}`).focus();
            } else if (event.key === "ArrowRight" && index < count - 1) {
              event.preventDefault();
              container.querySelector(`#${idPrefix}-${index + 2}`).focus();
            }
          });
          label.append(input);
          container.append(label);
        }
      }

      function buildHolders() {
        buildHolderRow(holderGrid, "holder", "Calculation row", true);
        buildHolderRow(extraHolderGrid, "extra-holder", "Additional row", true, false);
      }

      function buildLowerLayers() {
        for (const attribute of ATTRIBUTES) {
          const block = document.createElement("div");
          block.className = "layer-block";
          block.dataset.attribute = attribute;
          block.setAttribute("aria-label", `${ATTRIBUTE_NAMES[attribute]} points: not processed`);
          block.innerHTML = `
            <span class="layer-block-name">${ATTRIBUTE_NAMES[attribute]}</span>
            <strong class="layer-block-value">—</strong>
            <span class="layer-block-unit">points</span>`;
          sixBlockGrid.append(block);
        }
        buildHolderRow(fourBoxGrid, "four-box", "Four-box row", true, false, 4);
        buildHolderRow(twoBoxGrid, "two-box", "Two-box row", true, false, 2);
      }

      function getColorOutcome(cells) {
        const leftColor = cells[0];
        const rightColor = cells[4];
        if (leftColor === rightColor) {
          return {
            winners: [leftColor],
            reason: `Both finalist cells are ${COLOR_NAMES[leftColor]}. Matching colors win this bracket automatically.`
          };
        }

        const counts = new Map(COLORS.map(color => [color, cells.filter(cell => cell === color).length]));
        const leftCount = counts.get(leftColor);
        const rightCount = counts.get(rightColor);
        if (leftCount > rightCount) {
          return {
            winners: [leftColor],
            reason: `${COLOR_NAMES[leftColor]} appears ${leftCount} times among the eight Tier 0 cells, more than ${COLOR_NAMES[rightColor]} (${rightCount}).`
          };
        }
        if (rightCount > leftCount) {
          return {
            winners: [rightColor],
            reason: `${COLOR_NAMES[rightColor]} appears ${rightCount} times among the eight Tier 0 cells, more than ${COLOR_NAMES[leftColor]} (${leftCount}).`
          };
        }
        return {
          winners: [leftColor, rightColor],
          reason: `The finalist colors each appear ${leftCount} times among the eight Tier 0 cells, so the final is 50/50.`
        };
      }

      function calculatePoints(cells, tier0Attributes, tier1Attributes, tier2Attributes) {
        const totals = new Map(ATTRIBUTES.map(attribute => [attribute, 0]));
        const addPoints = (attribute, points) => totals.set(attribute, totals.get(attribute) + points);

        const tier0 = [];
        for (let bracket = 0; bracket < 4; bracket += 1) {
          const leftIndex = bracket * 2;
          const left = { color: cells[leftIndex], attribute: tier0Attributes[leftIndex], points: 1, detail: "Tier 0 base · +1" };
          const right = { color: cells[leftIndex + 1], attribute: tier0Attributes[leftIndex + 1], points: 1, detail: "Tier 0 base · +1" };
          addPoints(left.attribute, left.points);
          addPoints(right.attribute, right.points);
          tier0.push({ bracket: bracket + 1, left, right, advances: left.color });
        }

        const tier1Cells = tier0.map((bracket, index) => {
          const sameColour = bracket.left.color === bracket.right.color;
          const points = sameColour ? 2 : 3;
          const cell = {
            color: bracket.left.color,
            attribute: tier1Attributes[index],
            points,
            detail: `${sameColour ? "Matching" : "Different"} Tier 0 colors · +${points}`
          };
          addPoints(cell.attribute, cell.points);
          return cell;
        });

        const tier1 = [];
        for (let bracket = 0; bracket < 2; bracket += 1) {
          const left = tier1Cells[bracket * 2];
          const right = tier1Cells[bracket * 2 + 1];
          tier1.push({ bracket: bracket + 1, left, right, advances: left.color });
        }

        const finalists = tier1.map((bracket, index) => {
          const sameColour = bracket.left.color === bracket.right.color;
          const points = sameColour ? 2 : 3;
          const cell = {
            color: bracket.left.color,
            attribute: tier2Attributes[index],
            points,
            detail: `${sameColour ? "Matching" : "Different"} Tier 1 colors · +${points}`
          };
          addPoints(cell.attribute, cell.points);
          return cell;
        });

        return { tier0, tier1, finalists, totals, outcome: getColorOutcome(cells) };
      }

      function cellMarkup(cell, position) {
        return `
          <div class="cell-result">
            <span class="cell-position">${position}</span>
            <strong class="cell-colour color-${cell.color}">${COLOR_NAMES[cell.color]}</strong>
            <span class="cell-attribute">${ATTRIBUTE_NAMES[cell.attribute]} (${cell.attribute}) · +${cell.points}</span>
            <span class="cell-detail">${cell.detail}</span>
          </div>`;
      }

      function bracketMarkup(title, left, right, advances) {
        return `
          <article class="bracket-card">
            <div class="bracket-title">${title}</div>
            <div class="paired-cells">
              ${cellMarkup(left, "Left")}
              <span class="versus" aria-hidden="true">vs</span>
              ${cellMarkup(right, "Right")}
            </div>
            <div class="advances">${advances}</div>
          </article>`;
      }

      function renderResult(result, cells) {
        const winnerNames = result.outcome.winners.map(color => COLOR_NAMES[color]);
        document.getElementById("winnerName").textContent = winnerNames.join(" or ");
        document.getElementById("winnerReason").textContent = result.outcome.reason;
        document.getElementById("inputSummary").textContent = `Grandmasters color sequence: ${cells.join(" ")} · Winner and attribute totals shown separately.`;

        const tier0Markup = result.tier0.map(bracket => bracketMarkup(
          `Bracket ${bracket.bracket} · Tier 0`,
          bracket.left,
          bracket.right,
          `Left cell advances to Tier 1: ${COLOR_NAMES[bracket.advances]}`
        )).join("");
        const tier1Markup = result.tier1.map(bracket => bracketMarkup(
          `Bracket ${bracket.bracket} · Tier 1`,
          bracket.left,
          bracket.right,
          `Left cell advances to Tier 2: ${COLOR_NAMES[bracket.advances]}`
        )).join("");
        const finalMarkup = bracketMarkup(
          "Championship · Tier 2",
          result.finalists[0],
          result.finalists[1],
          `Bracket winner: ${winnerNames.join(" or ")}`
        );
        document.getElementById("tierColumns").innerHTML = `
          <section class="tier-column" aria-label="Tier 0 color and attribute calculation">
            <h3 class="tier-title">Tier 0 · 4 brackets</h3>
            <div class="tier-list">${tier0Markup}</div>
          </section>
          <section class="tier-column" aria-label="Tier 1 attribute calculation">
            <h3 class="tier-title">Tier 1 · 2 brackets</h3>
            <div class="tier-list">${tier1Markup}</div>
          </section>
          <section class="tier-column" aria-label="Tier 2 attribute calculation">
            <h3 class="tier-title">Tier 2 · final bracket</h3>
            <div class="tier-list">${finalMarkup}</div>
          </section>`;

        const highestPoints = Math.max(...ATTRIBUTES.map(attribute => result.totals.get(attribute)));
        sixBlockGrid.querySelectorAll(".layer-block").forEach(block => {
          const attribute = block.dataset.attribute;
          const points = result.totals.get(attribute);
          const glowLevel = highestPoints === 0 ? 0 : Math.max(0, Math.min(1, points / highestPoints));
          const borderStart = [52, 75, 105];
          const borderEnd = [205, 224, 255];
          const borderColor = borderStart.map((channel, index) =>
            Math.round(channel + (borderEnd[index] - channel) * glowLevel)
          );
          block.querySelector(".layer-block-value").textContent = String(points);
          block.style.borderColor = `rgb(${borderColor.join(", ")})`;
          block.style.boxShadow = `inset 0 1px 0 rgba(255, 255, 255, .035), 0 0 24px 4px rgba(131, 169, 255, ${glowLevel}), 0 0 38px rgba(131, 169, 255, ${glowLevel * 0.55})`;
          block.setAttribute("aria-label", `${ATTRIBUTE_NAMES[attribute]}: ${points} points`);
        });
        resultsPanel.hidden = false;
      }

      function showErrors(errors) {
        resultsPanel.hidden = true;
        message.textContent = errors.join(" ");
        message.hidden = false;
      }

      function validateRow(container, allowedCodes, singularName, pluralName, codeList) {
        const inputs = [...container.querySelectorAll("input")];
        const errors = [];
        const missing = [];
        const wrongLength = [];
        const invalid = [];
        inputs.forEach((input, index) => {
          const value = input.value;
          if (value.length === 0) {
            missing.push(index + 1);
            input.setAttribute("aria-invalid", "true");
          } else if (value.length !== 1) {
            wrongLength.push(index + 1);
            input.setAttribute("aria-invalid", "true");
          } else if (!allowedCodes.includes(value)) {
            invalid.push(index + 1);
            input.setAttribute("aria-invalid", "true");
          } else {
            input.removeAttribute("aria-invalid");
          }
        });

        function itemNames(numbers) {
          const isRange = numbers.length > 1 && numbers.every((number, index) => number === numbers[0] + index);
          const numberList = isRange
            ? `${numbers[0]}–${numbers[numbers.length - 1]}`
            : numbers.length === 1
              ? String(numbers[0])
              : numbers.length === 2
                ? `${numbers[0]} and ${numbers[1]}`
                : `${numbers.slice(0, -1).join(", ")}, and ${numbers[numbers.length - 1]}`;
          return `${numbers.length === 1 ? singularName : pluralName} ${numberList}`;
        }

        if (missing.length) errors.push(`Add a value to ${itemNames(missing)}.`);
        if (wrongLength.length) errors.push(`Enter one character in ${itemNames(wrongLength)}.`);
        if (invalid.length) errors.push(`Use ${codeList} in ${itemNames(invalid)}.`);
        return errors;
      }

      function calculate() {
        const cells = [...holderGrid.querySelectorAll("input")].map(input => input.value);
        const tier0Attributes = [...extraHolderGrid.querySelectorAll("input")].map(input => input.value);
        const tier1Attributes = [...fourBoxGrid.querySelectorAll("input")].map(input => input.value);
        const tier2Attributes = [...twoBoxGrid.querySelectorAll("input")].map(input => input.value);
        const errors = [
          ...validateRow(holderGrid, COLORS, "Tier 0 color cell", "Tier 0 color cells", "R, B, or Y"),
          ...validateRow(extraHolderGrid, ATTRIBUTES, "Tier 0 attribute input", "Tier 0 attribute inputs", "S, E, P, G, W, or X"),
          ...validateRow(fourBoxGrid, ATTRIBUTES, "Tier 1 attribute input", "Tier 1 attribute inputs", "S, E, P, G, W, or X"),
          ...validateRow(twoBoxGrid, ATTRIBUTES, "Tier 2 attribute input", "Tier 2 attribute inputs", "S, E, P, G, W, or X")
        ];

        if (errors.length > 0) {
          showErrors(errors);
          return;
        }

        message.hidden = true;
        const result = calculatePoints(cells, tier0Attributes, tier1Attributes, tier2Attributes);
        renderResult(result, cells);
      }

      buildHolders();
      buildLowerLayers();
      document.getElementById("calculatorForm").addEventListener("submit", event => {
        event.preventDefault();
        calculate();
      });
    })();
