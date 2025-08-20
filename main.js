// main.js（完成版：C=1文字戻る）
$(function () {
  let expression = "0";
  let lastType = "start";          // start|number|operator|dot|equal
  let hasDotInCurrentNumber = false;

  const $disp = $("#display");
  const render = () => $disp.text(expression);

  // 末尾が演算子やドットなら削除
  function trimTail() {
    expression = expression.replace(/[\+\-\×÷\.]+$/, "");
  }

  function inputNumber(n) {
    if (lastType === "equal" || expression === "Error") {
      expression = "0";
      hasDotInCurrentNumber = false;
    }
    // 直近の演算子直後の0は置換（7+0 → 7+5）
    const replaced = expression.replace(/([\+\-\×÷]|^)(0)$/, `$1${n}`);
    if (replaced !== expression) {
      expression = replaced;
    } else if (expression === "0") {
      expression = n;      // 式全体が0なら置換
    } else {
      expression += n;     // 通常は末尾に追加
    }
    lastType = "number";
    render();
  }

  function inputDot() {
    if (lastType === "equal" || expression === "Error") {
      expression = "0";
      hasDotInCurrentNumber = false;
    }
    if (hasDotInCurrentNumber) return; // 同じ数で . は1回だけ

    // 数字直後でないなら "0." を補う（演算子直後 or 先頭）
    if (lastType !== "number") {
      if (/[\+\-\×÷]$/.test(expression)) expression += "0";
      else if (expression === "0") { /* 0のままでOK */ }
    }

    expression += ".";
    hasDotInCurrentNumber = true;
    lastType = "dot";
    render();
  }

  function inputOperator(op) {
    if (expression === "Error") expression = "0";
    if (lastType === "start") return; // 先頭に演算子は置かない

    if (lastType === "operator" || lastType === "dot") {
      // 直前が演算子/ドットなら置き換え（連続禁止）
      expression = expression.replace(/[\+\-\×÷\.]$/, op);
    } else {
      expression += op;
    }
    hasDotInCurrentNumber = false;
    lastType = "operator";
    render();
  }

  function calc() {
    try {
      // 末尾の演算子/ドットを削ってから計算（7÷4+= 等OK）
      trimTail();
      const jsExpr = expression.replace(/×/g, "*").replace(/÷/g, "/");
      const result = Function(`"use strict"; return (${jsExpr || "0"})`)();
      expression = String(result);
      lastType = "equal";
      hasDotInCurrentNumber = expression.includes(".");
      render();
    } catch {
      expression = "Error";
      lastType = "equal";
      hasDotInCurrentNumber = false;
      render();
    }
  }

  // AC: すべてクリア
  function allClear() {
    expression = "0";
    lastType = "start";
    hasDotInCurrentNumber = false;
    render();
  }

  // C: 1文字だけ消す（数字でも演算子でも）
  function backspace() {
    if (expression === "Error") return allClear();

    if (!expression || expression.length <= 1) {
      expression = "0";
    } else {
      expression = expression.slice(0, -1);
    }
    if (expression === "" || expression === "-") expression = "0";

    // 末尾から状態再計算
    const tail = expression.slice(-1);
    if (/[0-9]/.test(tail)) {
      lastType = "number";
      const lastOpIndex = Math.max(
        expression.lastIndexOf("+"),
        expression.lastIndexOf("-"),
        expression.lastIndexOf("×"),
        expression.lastIndexOf("÷")
      );
      const currentNum = expression.slice(lastOpIndex + 1);
      hasDotInCurrentNumber = currentNum.includes(".");
    } else if (tail === ".") {
      lastType = "dot";
      hasDotInCurrentNumber = true;
    } else if (/[+\-×÷]/.test(tail)) {
      lastType = "operator";
      hasDotInCurrentNumber = false;
    } else {
      lastType = expression === "0" ? "start" : "number";
      hasDotInCurrentNumber = expression.includes(".");
    }
    render();
  }

  // クリック配線
  $(document).on("click", ".buttons button", function (e) {
    e.preventDefault();
    const v = $(this).text().trim();

    if (/^\d$/.test(v)) return inputNumber(v);
    if (v === ".") return inputDot();
    if (["+", "-", "×", "÷"].includes(v)) return inputOperator(v);
    if (v === "=") return calc();
    if (v === "C") return backspace();  // ← 1文字戻る
    if (v === "AC") return allClear();
  });

  render(); 
});
