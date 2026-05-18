(function () {
  "use strict";

  const SENTINEL = "__ASTRA_CHECK__";

  function builtinRead(fileName) {
    if (
      window.Sk.builtinFiles === undefined ||
      window.Sk.builtinFiles.files[fileName] === undefined
    ) {
      throw new Error("Skulpt ei leia faili: " + fileName);
    }
    return window.Sk.builtinFiles.files[fileName];
  }

  function buildProgram(userCode, validationCode) {
    return [
      "__mission_lines__ = []",
      "__mission_original_print__ = print",
      "def print(*args, **kwargs):",
      "    sep = kwargs.get('sep', ' ')",
      "    end = kwargs.get('end', '\\n')",
      "    text = sep.join([str(arg) for arg in args]) + end",
      "    __mission_lines__.append(text)",
      "    __mission_original_print__(*args, **kwargs)",
      "",
      userCode,
      "",
      "__mission_output__ = ''.join(__mission_lines__)",
      validationCode,
      "print('" + SENTINEL + "' + ('PASS' if passed else 'FAIL') + '|' + feedback)"
    ].join("\n");
  }

  function splitOutput(rawOutput) {
    const lines = rawOutput.split(/\r?\n/);
    let status = null;
    let feedback = "";
    const visibleLines = [];

    lines.forEach((line) => {
      if (line.startsWith(SENTINEL)) {
        const payload = line.slice(SENTINEL.length);
        const separatorIndex = payload.indexOf("|");
        status = payload.slice(0, separatorIndex);
        feedback = payload.slice(separatorIndex + 1);
      } else {
        visibleLines.push(line);
      }
    });

    return {
      passed: status === "PASS",
      feedback,
      output: visibleLines.join("\n").trimEnd()
    };
  }

  async function run(userCode, validationCode, inputs) {
    if (!window.Sk || !window.Sk.misceval) {
      throw new Error("Skulpt ei ole laaditud. Kontrolli vendor-faile.");
    }

    let rawOutput = "";
    const inputQueue = [...(inputs || [])];
    const outputCollector = (text) => {
      rawOutput += text;
    };

    window.Sk.configure({
      output: outputCollector,
      read: builtinRead,
      inputfun: (prompt) => {
        if (prompt) {
          outputCollector(prompt);
        }
        return inputQueue.length ? inputQueue.shift() : "";
      },
      inputfunTakesPrompt: true,
      execLimit: 5000,
      __future__: window.Sk.python3
    });

    const program = buildProgram(userCode, validationCode);

    await window.Sk.misceval.asyncToPromise(() =>
      window.Sk.importMainWithBody("<stdin>", false, program, true)
    );

    return splitOutput(rawOutput);
  }

  window.PythonRunner = {
    run
  };
})();
