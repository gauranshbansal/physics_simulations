// Limit the user-facing expression evaluator to scalar arithmetic.
const boundedExpression = (() => {
  const operators = new Set(['add', 'subtract', 'multiply', 'divide', 'pow', 'mod', 'unaryPlus', 'unaryMinus']);
  const unaryFunctions = new Set(['abs', 'acos', 'acosh', 'asin', 'asinh', 'atan', 'atanh', 'ceil', 'cos', 'cosh', 'cot', 'csc', 'exp', 'floor', 'log10', 'log2', 'round', 'sec', 'sign', 'sin', 'sinh', 'sqrt', 'tan', 'tanh', 'cbrt', 'expm1', 'log1p']);
  const arities = new Map([['log', [1, 2]], ['pow', [2]], ['atan2', [2]], ['min', [2]], ['max', [2]]]);
  return (source, variables) => {
    if (source.length > 256) throw Error('Equations are limited to 256 characters.');
    const node = math.parse(source);
    const names = new Set([...variables, 'e', 'pi']);
    let count = 0;
    function validate(part, depth) {
      if (++count > 64 || depth > 14) throw Error('Simplify this equation before running it.');
      if (part.isConstantNode && typeof part.value === 'number' && Number.isFinite(part.value)) return;
      if (part.isSymbolNode && names.has(part.name)) return;
      if (part.isParenthesisNode) { validate(part.content, depth + 1); return; }
      if (part.isOperatorNode && operators.has(part.fn)) { part.args.forEach(child => validate(child, depth + 1)); return; }
      if (part.isFunctionNode && part.fn.isSymbolNode) {
        const arity = arities.get(part.name) ?? (unaryFunctions.has(part.name) ? [1] : []);
        if (arity.includes(part.args.length)) { part.args.forEach(child => validate(child, depth + 1)); return; }
      }
      throw Error('Use scalar math functions, numbers, and the equation variables.');
    }
    validate(node, 0);
    return node;
  };
})();
