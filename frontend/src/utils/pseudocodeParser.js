export const KEYWORDS = new Set([
  'function',
  'procedure',
  'return',
  'let',
  'var',
  'const',
  'if',
  'then',
  'else',
  'elif',
  'for',
  'to',
  'downto',
  'step',
  'in',
  'while',
  'do',
  'end',
  'and',
  'or',
  'not',
  'true',
  'false',
  'null',
  'break',
  'continue',
  'swap',
]);

export const BUILTIN_FUNCTIONS = new Set([
  'length',
  'len',
  'floor',
  'ceil',
  'abs',
  'min',
  'max',
  'swap',
  'print',
  'push',
  'pop',
  'append',
  'sort',
]);

export const AUTOCOMPLETE_ITEMS = [
  { label: 'function', kind: 'keyword', insert: 'function name(arr)\n    \nend' },
  { label: 'procedure', kind: 'keyword', insert: 'procedure name(A)\n    \nend' },
  { label: 'if', kind: 'keyword', insert: 'if condition then\n    \nend' },
  { label: 'else', kind: 'keyword', insert: 'else\n    ' },
  { label: 'elif', kind: 'keyword', insert: 'elif condition then\n    ' },
  { label: 'for', kind: 'keyword', insert: 'for i := 0 to n - 1 do\n    \nend' },
  { label: 'while', kind: 'keyword', insert: 'while condition do\n    \nend' },
  { label: 'let', kind: 'keyword', insert: 'let x := 0' },
  { label: 'var', kind: 'keyword', insert: 'var x := 0' },
  { label: 'const', kind: 'keyword', insert: 'const x := 0' },
  { label: 'return', kind: 'keyword', insert: 'return ' },
  { label: 'swap', kind: 'builtin', insert: 'swap(A[i], A[j])' },
  { label: 'break', kind: 'keyword', insert: 'break' },
  { label: 'continue', kind: 'keyword', insert: 'continue' },
  { label: 'length', kind: 'builtin', insert: 'length(A)' },
  { label: 'floor', kind: 'builtin', insert: 'floor()' },
  { label: 'min', kind: 'builtin', insert: 'min(a, b)' },
  { label: 'max', kind: 'builtin', insert: 'max(a, b)' },
  { label: 'abs', kind: 'builtin', insert: 'abs(x)' },
  { label: 'true', kind: 'literal', insert: 'true' },
  { label: 'false', kind: 'literal', insert: 'false' },
  { label: 'null', kind: 'literal', insert: 'null' },
];

const MULTI_CHAR_OPS = {
  ':=': 'ASSIGN',
  '<-': 'ASSIGN',
  '==': 'EQ',
  '!=': 'NEQ',
  '<=': 'LTE',
  '>=': 'GTE',
  '&&': 'AND',
  '||': 'OR',
};

const SINGLE_CHAR_TOKENS = {
  '+': 'PLUS',
  '-': 'MINUS',
  '*': 'STAR',
  '/': 'SLASH',
  '%': 'PERCENT',
  '=': 'ASSIGN',
  '<': 'LT',
  '>': 'GT',
  '!': 'NOT',
  '(': 'LPAREN',
  ')': 'RPAREN',
  '[': 'LBRACKET',
  ']': 'RBRACKET',
  '{': 'LBRACE',
  '}': 'RBRACE',
  ',': 'COMMA',
  ':': 'COLON',
  ';': 'SEMI',
};

export function tokenizePseudocode(source) {
  const tokens = [];
  let i = 0;
  let line = 1;
  let col = 1;
  const n = source.length;

  while (i < n) {
    const ch = source[i];

    if (ch === ' ' || ch === '\t' || ch === '\r') {
      i++;
      col++;
      continue;
    }

    if (ch === '\n') {
      tokens.push({ type: 'NEWLINE', value: '\\n', line, column: col });
      i++;
      line++;
      col = 1;
      continue;
    }

    if ((ch === '/' && source[i + 1] === '/') || ch === '#') {
      while (i < n && source[i] !== '\n') {
        i++;
        col++;
      }
      continue;
    }

    const two = source.slice(i, i + 2);
    if (MULTI_CHAR_OPS[two]) {
      tokens.push({ type: MULTI_CHAR_OPS[two], value: two, line, column: col });
      i += 2;
      col += 2;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const quote = ch;
      const startCol = col;
      i++;
      col++;
      let buf = '';
      while (i < n && source[i] !== quote) {
        if (source[i] === '\n') {
          throw {
            message: `Unterminated string literal starting at line ${line}, column ${startCol}.`,
            line,
            column: startCol,
          };
        }
        if (source[i] === '\\' && i + 1 < n) {
          i++;
          col++;
        }
        buf += source[i];
        i++;
        col++;
      }
      if (i >= n) {
        throw {
          message: `Unterminated string literal starting at line ${line}, column ${startCol}.`,
          line,
          column: startCol,
        };
      }
      i++;
      col++;
      tokens.push({ type: 'STRING', value: buf, line, column: startCol });
      continue;
    }

    if (/\d/.test(ch)) {
      const startCol = col;
      let raw = '';
      let hasDot = false;
      while (i < n && (/\d/.test(source[i]) || (source[i] === '.' && !hasDot))) {
        if (source[i] === '.') hasDot = true;
        raw += source[i];
        i++;
        col++;
      }
      tokens.push({
        type: 'NUMBER',
        value: hasDot ? parseFloat(raw) : parseInt(raw, 10),
        line,
        column: startCol,
      });
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      const startCol = col;
      let word = '';
      while (i < n && /[a-zA-Z0-9_]/.test(source[i])) {
        word += source[i];
        i++;
        col++;
      }
      const lower = word.toLowerCase();
      if (KEYWORDS.has(lower)) {
        tokens.push({ type: 'KEYWORD', value: lower, line, column: startCol });
      } else {
        tokens.push({ type: 'IDENT', value: word, line, column: startCol });
      }
      continue;
    }

    if (SINGLE_CHAR_TOKENS[ch]) {
      tokens.push({ type: SINGLE_CHAR_TOKENS[ch], value: ch, line, column: col });
      i++;
      col++;
      continue;
    }

    throw {
      message: `Unexpected character '${ch}' at line ${line}, column ${col}.`,
      line,
      column: col,
    };
  }

  tokens.push({ type: 'EOF', value: null, line, column: col });
  return tokens;
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
    this.diagnostics = [];
  }

  current() {
    return this.tokens[this.pos] || this.tokens[this.tokens.length - 1];
  }

  advance() {
    const tok = this.current();
    this.pos = Math.min(this.pos + 1, this.tokens.length - 1);
    return tok;
  }

  matchType(...types) {
    if (types.includes(this.current().type)) return this.advance();
    return null;
  }

  matchKeyword(...words) {
    const tok = this.current();
    if (tok.type === 'KEYWORD' && words.includes(tok.value)) return this.advance();
    return null;
  }

  expectType(type, message) {
    const tok = this.current();
    if (tok.type === type) return this.advance();
    throw { message, line: tok.line, column: tok.column, code: 'SYNTAX_ERROR' };
  }

  skipNewlines() {
    while (this.current().type === 'NEWLINE' || this.current().type === 'SEMI') {
      this.advance();
    }
  }

  synchronize() {
    while (!['EOF', 'NEWLINE', 'SEMI', 'RBRACE'].includes(this.current().type)) {
      if (
        this.current().type === 'KEYWORD' &&
        ['function', 'procedure', 'if', 'for', 'while', 'return', 'let', 'var', 'const', 'end'].includes(
          this.current().value
        )
      ) {
        break;
      }
      this.advance();
    }
    if (this.current().type === 'NEWLINE' || this.current().type === 'SEMI') {
      this.advance();
    }
  }

  parse() {
    const body = [];
    this.skipNewlines();
    while (this.current().type !== 'EOF') {
      try {
        const stmt = this.parseStatement();
        if (stmt) body.push(stmt);
      } catch (err) {
        this.diagnostics.push({
          severity: 'error',
          code: err.code || 'SYNTAX_ERROR',
          message: err.message || 'Syntax error.',
          line: err.line || 1,
          column: err.column || 1,
        });
        this.synchronize();
      }
      this.skipNewlines();
    }
    return { type: 'Program', body };
  }

  parseBlock(stopKeywords) {
    const stmts = [];
    this.skipNewlines();
    if (this.matchType('LBRACE')) {
      this.skipNewlines();
      while (!['RBRACE', 'EOF'].includes(this.current().type)) {
        const stmt = this.parseStatement();
        if (stmt) stmts.push(stmt);
        this.skipNewlines();
      }
      this.expectType('RBRACE', "Expected '}' to close block.");
      return stmts;
    }

    while (this.current().type !== 'EOF') {
      this.skipNewlines();
      const tok = this.current();
      if (tok.type === 'EOF' || tok.type === 'RBRACE') break;
      if (tok.type === 'KEYWORD' && stopKeywords.has(tok.value)) break;
      const stmt = this.parseStatement();
      if (stmt) stmts.push(stmt);
      this.skipNewlines();
    }
    return stmts;
  }

  parseStatement() {
    this.skipNewlines();
    const tok = this.current();
    if (tok.type === 'EOF') return null;

    if (tok.type === 'KEYWORD') {
      if (tok.value === 'function' || tok.value === 'procedure') return this.parseFunction();
      if (['let', 'var', 'const'].includes(tok.value)) return this.parseVarDeclaration();
      if (tok.value === 'if') return this.parseIf();
      if (tok.value === 'for') return this.parseFor();
      if (tok.value === 'while') return this.parseWhile();
      if (tok.value === 'return') return this.parseReturn();
      if (tok.value === 'break') {
        this.advance();
        return { type: 'BreakStatement', line: tok.line, column: tok.column };
      }
      if (tok.value === 'continue') {
        this.advance();
        return { type: 'ContinueStatement', line: tok.line, column: tok.column };
      }
      if (tok.value === 'swap') return this.parseSwap();
    }

    const expr = this.parseExpression();
    if (this.matchType('ASSIGN')) {
      const value = this.parseExpression();
      if (!['Identifier', 'IndexExpression'].includes(expr.type)) {
        throw {
          message: 'Invalid assignment target. Expected a variable or array element.',
          line: tok.line,
          column: tok.column,
          code: 'SYNTAX_ERROR',
        };
      }
      return {
        type: 'Assignment',
        target: expr,
        value,
        line: tok.line,
        column: tok.column,
      };
    }

    return {
      type: 'ExpressionStatement',
      expression: expr,
      line: tok.line,
      column: tok.column,
    };
  }

  parseFunction() {
    const kw = this.advance();
    const nameTok = this.expectType('IDENT', `Expected function name after '${kw.value}'.`);
    this.expectType('LPAREN', `Expected '(' after function name '${nameTok.value}'.`);
    const params = [];
    if (this.current().type !== 'RPAREN') {
      while (true) {
        const p = this.expectType('IDENT', 'Expected parameter name.');
        params.push(p.value);
        if (this.matchType('COLON')) {
          while (!['COMMA', 'RPAREN', 'NEWLINE', 'EOF'].includes(this.current().type)) {
            this.advance();
          }
        }
        if (!this.matchType('COMMA')) break;
      }
    }
    this.expectType('RPAREN', `Expected ')' after parameters of '${nameTok.value}'.`);
    this.skipNewlines();
    const usesBraces = this.current().type === 'LBRACE';
    const body = this.parseBlock(new Set(['end']));
    if (!usesBraces && this.current().type === 'KEYWORD' && this.current().value === 'end') {
      this.advance();
    }
    return {
      type: 'FunctionDeclaration',
      name: nameTok.value,
      params,
      body,
      line: kw.line,
      column: kw.column,
    };
  }

  parseVarDeclaration() {
    const kw = this.advance();
    const nameTok = this.expectType('IDENT', `Expected variable name after '${kw.value}'.`);
    let init = null;
    if (this.matchType('ASSIGN')) {
      init = this.parseExpression();
    }
    return {
      type: 'VariableDeclaration',
      kind: kw.value,
      name: nameTok.value,
      init,
      line: kw.line,
      column: kw.column,
    };
  }

  parseSwap() {
    const kw = this.advance();
    this.expectType('LPAREN', "Expected '(' after 'swap'.");
    const left = this.parseExpression();
    this.expectType('COMMA', "Expected ',' between swap operands.");
    const right = this.parseExpression();
    this.expectType('RPAREN', "Expected ')' after swap operands.");
    return {
      type: 'SwapStatement',
      left,
      right,
      line: kw.line,
      column: kw.column,
    };
  }

  parseIf() {
    const kw = this.advance();
    const condition = this.parseExpression();
    this.matchKeyword('then');
    this.skipNewlines();
    const usesBraces = this.current().type === 'LBRACE';
    const consequent = this.parseBlock(new Set(['else', 'elif', 'end']));
    let alternate = [];

    if (this.current().type === 'KEYWORD' && this.current().value === 'elif') {
      alternate = [this.parseIf()];
    } else if (this.matchKeyword('else')) {
      if (this.current().type === 'KEYWORD' && this.current().value === 'if') {
        alternate = [this.parseIf()];
      } else {
        this.skipNewlines();
        alternate = this.parseBlock(new Set(['end']));
        if (!usesBraces && this.current().type === 'KEYWORD' && this.current().value === 'end') {
          this.advance();
        }
      }
    } else if (!usesBraces && this.current().type === 'KEYWORD' && this.current().value === 'end') {
      this.advance();
    }

    return {
      type: 'IfStatement',
      condition,
      consequent,
      alternate,
      line: kw.line,
      column: kw.column,
    };
  }

  parseFor() {
    const kw = this.advance();
    const varTok = this.expectType('IDENT', "Expected loop variable name after 'for'.");
    if (this.matchType('ASSIGN')) {
      const start = this.parseExpression();
      let direction = 'to';
      if (this.matchKeyword('to')) direction = 'to';
      else if (this.matchKeyword('downto')) direction = 'downto';
      else {
        const t = this.current();
        throw {
          message: "Expected 'to' or 'downto' in for loop.",
          line: t.line,
          column: t.column,
        };
      }
      const end = this.parseExpression();
      let step = null;
      if (this.matchKeyword('step')) step = this.parseExpression();
      this.matchKeyword('do');
      this.skipNewlines();
      const usesBraces = this.current().type === 'LBRACE';
      const body = this.parseBlock(new Set(['end']));
      if (!usesBraces && this.current().type === 'KEYWORD' && this.current().value === 'end') {
        this.advance();
      }
      return {
        type: 'ForRangeLoop',
        variable: varTok.value,
        start,
        end,
        direction,
        step,
        body,
        line: kw.line,
        column: kw.column,
      };
    }

    if (this.matchKeyword('in')) {
      const iterable = this.parseExpression();
      this.matchKeyword('do');
      this.skipNewlines();
      const usesBraces = this.current().type === 'LBRACE';
      const body = this.parseBlock(new Set(['end']));
      if (!usesBraces && this.current().type === 'KEYWORD' && this.current().value === 'end') {
        this.advance();
      }
      return {
        type: 'ForInLoop',
        variable: varTok.value,
        iterable,
        body,
        line: kw.line,
        column: kw.column,
      };
    }

    const t = this.current();
    throw {
      message: "Expected ':=' (or '=') or 'in' after for loop variable.",
      line: t.line,
      column: t.column,
    };
  }

  parseWhile() {
    const kw = this.advance();
    const condition = this.parseExpression();
    this.matchKeyword('do');
    this.skipNewlines();
    const usesBraces = this.current().type === 'LBRACE';
    const body = this.parseBlock(new Set(['end']));
    if (!usesBraces && this.current().type === 'KEYWORD' && this.current().value === 'end') {
      this.advance();
    }
    return {
      type: 'WhileLoop',
      condition,
      body,
      line: kw.line,
      column: kw.column,
    };
  }

  parseReturn() {
    const kw = this.advance();
    let value = null;
    if (!['NEWLINE', 'SEMI', 'RBRACE', 'EOF'].includes(this.current().type)) {
      if (
        !(
          this.current().type === 'KEYWORD' &&
          ['end', 'else', 'elif'].includes(this.current().value)
        )
      ) {
        value = this.parseExpression();
      }
    }
    return {
      type: 'ReturnStatement',
      value,
      line: kw.line,
      column: kw.column,
    };
  }

  parseExpression() {
    return this.parseOr();
  }

  parseOr() {
    let expr = this.parseAnd();
    while (
      this.current().type === 'OR' ||
      (this.current().type === 'KEYWORD' && this.current().value === 'or')
    ) {
      const op = this.advance();
      expr = {
        type: 'BinaryExpression',
        operator: 'or',
        left: expr,
        right: this.parseAnd(),
        line: op.line,
        column: op.column,
      };
    }
    return expr;
  }

  parseAnd() {
    let expr = this.parseEquality();
    while (
      this.current().type === 'AND' ||
      (this.current().type === 'KEYWORD' && this.current().value === 'and')
    ) {
      const op = this.advance();
      expr = {
        type: 'BinaryExpression',
        operator: 'and',
        left: expr,
        right: this.parseEquality(),
        line: op.line,
        column: op.column,
      };
    }
    return expr;
  }

  parseEquality() {
    let expr = this.parseComparison();
    while (['EQ', 'NEQ'].includes(this.current().type)) {
      const op = this.advance();
      expr = {
        type: 'BinaryExpression',
        operator: op.value,
        left: expr,
        right: this.parseComparison(),
        line: op.line,
        column: op.column,
      };
    }
    return expr;
  }

  parseComparison() {
    let expr = this.parseTerm();
    while (['LT', 'LTE', 'GT', 'GTE'].includes(this.current().type)) {
      const op = this.advance();
      expr = {
        type: 'BinaryExpression',
        operator: op.value,
        left: expr,
        right: this.parseTerm(),
        line: op.line,
        column: op.column,
      };
    }
    return expr;
  }

  parseTerm() {
    let expr = this.parseFactor();
    while (['PLUS', 'MINUS'].includes(this.current().type)) {
      const op = this.advance();
      expr = {
        type: 'BinaryExpression',
        operator: op.value,
        left: expr,
        right: this.parseFactor(),
        line: op.line,
        column: op.column,
      };
    }
    return expr;
  }

  parseFactor() {
    let expr = this.parseUnary();
    while (['STAR', 'SLASH', 'PERCENT'].includes(this.current().type)) {
      const op = this.advance();
      expr = {
        type: 'BinaryExpression',
        operator: op.value,
        left: expr,
        right: this.parseUnary(),
        line: op.line,
        column: op.column,
      };
    }
    return expr;
  }

  parseUnary() {
    if (
      ['MINUS', 'NOT'].includes(this.current().type) ||
      (this.current().type === 'KEYWORD' && this.current().value === 'not')
    ) {
      const op = this.advance();
      return {
        type: 'UnaryExpression',
        operator: op.value,
        operand: this.parseUnary(),
        line: op.line,
        column: op.column,
      };
    }
    return this.parsePostfix();
  }

  parsePostfix() {
    let expr = this.parsePrimary();
    while (true) {
      if (this.matchType('LBRACKET')) {
        const index = this.parseExpression();
        this.expectType('RBRACKET', "Expected ']' after index expression.");
        expr = {
          type: 'IndexExpression',
          object: expr,
          index,
          line: expr.line,
          column: expr.column,
        };
      } else if (this.matchType('LPAREN')) {
        const args = [];
        if (this.current().type !== 'RPAREN') {
          while (true) {
            args.push(this.parseExpression());
            if (!this.matchType('COMMA')) break;
          }
        }
        this.expectType('RPAREN', "Expected ')' after function arguments.");
        expr = {
          type: 'CallExpression',
          callee: expr,
          arguments: args,
          line: expr.line,
          column: expr.column,
        };
      } else {
        break;
      }
    }
    return expr;
  }

  parsePrimary() {
    const tok = this.current();
    if (tok.type === 'NUMBER') {
      this.advance();
      return { type: 'Literal', value: tok.value, rawType: 'number', line: tok.line, column: tok.column };
    }
    if (tok.type === 'STRING') {
      this.advance();
      return { type: 'Literal', value: tok.value, rawType: 'string', line: tok.line, column: tok.column };
    }
    if (tok.type === 'KEYWORD' && ['true', 'false', 'null'].includes(tok.value)) {
      this.advance();
      return {
        type: 'Literal',
        value: tok.value === 'true' ? true : tok.value === 'false' ? false : null,
        rawType: tok.value,
        line: tok.line,
        column: tok.column,
      };
    }
    if (tok.type === 'IDENT') {
      this.advance();
      return { type: 'Identifier', name: tok.value, line: tok.line, column: tok.column };
    }
    if (this.matchType('LPAREN')) {
      const expr = this.parseExpression();
      this.expectType('RPAREN', "Expected ')' to close parenthesized expression.");
      return expr;
    }
    if (this.matchType('LBRACKET')) {
      const elements = [];
      if (this.current().type !== 'RBRACKET') {
        while (true) {
          elements.push(this.parseExpression());
          if (!this.matchType('COMMA')) break;
        }
      }
      this.expectType('RBRACKET', "Expected ']' to close array literal.");
      return { type: 'ArrayLiteral', elements, line: tok.line, column: tok.column };
    }
    throw {
      message: `Unexpected token '${tok.value ?? 'end of input'}'.`,
      line: tok.line,
      column: tok.column,
    };
  }
}

function analyzeSemantics(ast) {
  const diagnostics = [];
  const declaredFunctions = {};
  const variables = new Set();
  const scopes = [new Set()];

  for (const node of ast.body) {
    if (node.type === 'FunctionDeclaration') {
      if (declaredFunctions[node.name] !== undefined) {
        diagnostics.push({
          severity: 'warning',
          code: 'DUPLICATE_FUNCTION',
          message: `Function '${node.name}' is already declared.`,
          line: node.line,
          column: node.column,
        });
      }
      declaredFunctions[node.name] = node.params.length;
    }
  }

  const isDeclared = (name) => scopes.some((s) => s.has(name));
  const declare = (name) => {
    scopes[scopes.length - 1].add(name);
    variables.add(name);
  };

  const visitExpr = (node, inLoop, inFn) => {
    if (!node) return;
    if (node.type === 'Identifier') {
      if (
        !isDeclared(node.name) &&
        declaredFunctions[node.name] === undefined &&
        !BUILTIN_FUNCTIONS.has(node.name)
      ) {
        diagnostics.push({
          severity: 'warning',
          code: 'UNDECLARED_IDENTIFIER',
          message: `Identifier '${node.name}' may be used before assignment.`,
          line: node.line,
          column: node.column,
        });
      }
    } else if (node.type === 'BinaryExpression') {
      visitExpr(node.left, inLoop, inFn);
      visitExpr(node.right, inLoop, inFn);
    } else if (node.type === 'UnaryExpression') {
      visitExpr(node.operand, inLoop, inFn);
    } else if (node.type === 'IndexExpression') {
      visitExpr(node.object, inLoop, inFn);
      visitExpr(node.index, inLoop, inFn);
    } else if (node.type === 'ArrayLiteral') {
      node.elements.forEach((el) => visitExpr(el, inLoop, inFn));
    } else if (node.type === 'CallExpression') {
      if (node.callee.type === 'Identifier') {
        const fname = node.callee.name;
        if (declaredFunctions[fname] === undefined && !BUILTIN_FUNCTIONS.has(fname)) {
          diagnostics.push({
            severity: 'warning',
            code: 'UNKNOWN_FUNCTION',
            message: `Call to unknown function '${fname}'.`,
            line: node.line,
            column: node.column,
          });
        } else if (declaredFunctions[fname] !== undefined) {
          const expected = declaredFunctions[fname];
          const actual = node.arguments.length;
          if (actual !== expected) {
            diagnostics.push({
              severity: 'error',
              code: 'ARITY_MISMATCH',
              message: `Function '${fname}' expects ${expected} argument(s), got ${actual}.`,
              line: node.line,
              column: node.column,
            });
          }
        }
      }
      node.arguments.forEach((arg) => visitExpr(arg, inLoop, inFn));
    }
  };

  const visitStmt = (node, inLoop, inFn) => {
    switch (node.type) {
      case 'FunctionDeclaration':
        scopes.push(new Set(node.params));
        node.params.forEach((p) => variables.add(p));
        node.body.forEach((s) => visitStmt(s, false, true));
        scopes.pop();
        break;
      case 'VariableDeclaration':
        visitExpr(node.init, inLoop, inFn);
        declare(node.name);
        break;
      case 'Assignment':
        visitExpr(node.value, inLoop, inFn);
        if (node.target.type === 'Identifier') declare(node.target.name);
        else visitExpr(node.target, inLoop, inFn);
        break;
      case 'SwapStatement':
        visitExpr(node.left, inLoop, inFn);
        visitExpr(node.right, inLoop, inFn);
        break;
      case 'IfStatement':
        visitExpr(node.condition, inLoop, inFn);
        scopes.push(new Set());
        node.consequent.forEach((s) => visitStmt(s, inLoop, inFn));
        scopes.pop();
        if (node.alternate?.length) {
          scopes.push(new Set());
          node.alternate.forEach((s) => visitStmt(s, inLoop, inFn));
          scopes.pop();
        }
        break;
      case 'ForRangeLoop':
        visitExpr(node.start, inLoop, inFn);
        visitExpr(node.end, inLoop, inFn);
        visitExpr(node.step, inLoop, inFn);
        scopes.push(new Set([node.variable]));
        variables.add(node.variable);
        node.body.forEach((s) => visitStmt(s, true, inFn));
        scopes.pop();
        break;
      case 'ForInLoop':
        visitExpr(node.iterable, inLoop, inFn);
        scopes.push(new Set([node.variable]));
        variables.add(node.variable);
        node.body.forEach((s) => visitStmt(s, true, inFn));
        scopes.pop();
        break;
      case 'WhileLoop':
        visitExpr(node.condition, inLoop, inFn);
        scopes.push(new Set());
        node.body.forEach((s) => visitStmt(s, true, inFn));
        scopes.pop();
        break;
      case 'ReturnStatement':
        if (!inFn) {
          diagnostics.push({
            severity: 'error',
            code: 'RETURN_OUTSIDE_FUNCTION',
            message: "'return' statement must be inside a function or procedure.",
            line: node.line,
            column: node.column,
          });
        }
        visitExpr(node.value, inLoop, inFn);
        break;
      case 'BreakStatement':
      case 'ContinueStatement':
        if (!inLoop) {
          const kw = node.type === 'BreakStatement' ? 'break' : 'continue';
          diagnostics.push({
            severity: 'error',
            code: 'LOOP_CONTROL_OUTSIDE_LOOP',
            message: `'${kw}' statement can only be used inside a loop.`,
            line: node.line,
            column: node.column,
          });
        }
        break;
      case 'ExpressionStatement':
        visitExpr(node.expression, inLoop, inFn);
        break;
      default:
        break;
    }
  };

  ast.body.forEach((stmt) => visitStmt(stmt, false, false));

  return {
    diagnostics,
    symbols: {
      functions: Object.entries(declaredFunctions).map(([name, paramsCount]) => ({
        name,
        paramsCount,
      })),
      variables: Array.from(variables).sort(),
    },
  };
}

export function parsePseudocodeLocal(source) {
  if (!source || !source.trim()) {
    return {
      valid: false,
      ast: { type: 'Program', body: [] },
      diagnostics: [
        {
          severity: 'error',
          code: 'EMPTY_INPUT',
          message: 'Algorithm editor is empty. Enter pseudocode to parse.',
          line: 1,
          column: 1,
        },
      ],
      symbols: { functions: [], variables: [] },
      tokenCount: 0,
    };
  }

  let tokens;
  try {
    tokens = tokenizePseudocode(source);
  } catch (err) {
    return {
      valid: false,
      ast: { type: 'Program', body: [] },
      diagnostics: [
        {
          severity: 'error',
          code: 'LEXER_ERROR',
          message: err.message,
          line: err.line || 1,
          column: err.column || 1,
        },
      ],
      symbols: { functions: [], variables: [] },
      tokenCount: 0,
    };
  }

  const parser = new Parser(tokens);
  const ast = parser.parse();
  const { diagnostics: semanticDiags, symbols } = analyzeSemantics(ast);
  const allDiagnostics = [...parser.diagnostics, ...semanticDiags];
  const hasErrors = allDiagnostics.some((d) => d.severity === 'error');

  return {
    valid: !hasErrors,
    ast,
    diagnostics: allDiagnostics,
    symbols,
    tokenCount: tokens.length,
  };
}

// Lightweight tokenizer for syntax highlighting in the editor overlay
export function highlightLine(line) {
  const tokens = [];
  let i = 0;
  const n = line.length;

  while (i < n) {
    const ch = line[i];

    // Comment
    if ((ch === '/' && line[i + 1] === '/') || ch === '#') {
      tokens.push({ type: 'comment', text: line.slice(i) });
      break;
    }

    // String
    if (ch === '"' || ch === "'") {
      const q = ch;
      let j = i + 1;
      while (j < n && line[j] !== q) {
        if (line[j] === '\\') j++;
        j++;
      }
      tokens.push({ type: 'string', text: line.slice(i, Math.min(j + 1, n)) });
      i = j + 1;
      continue;
    }

    // Number
    if (/\d/.test(ch)) {
      let j = i;
      while (j < n && /[\d.]/.test(line[j])) j++;
      tokens.push({ type: 'number', text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Word
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i;
      while (j < n && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      const lower = word.toLowerCase();
      if (KEYWORDS.has(lower)) {
        tokens.push({ type: 'keyword', text: word });
      } else if (BUILTIN_FUNCTIONS.has(lower) || line[j] === '(') {
        tokens.push({ type: 'fn', text: word });
      } else {
        tokens.push({ type: 'ident', text: word });
      }
      i = j;
      continue;
    }

    // Operators
    const two = line.slice(i, i + 2);
    if (MULTI_CHAR_OPS[two]) {
      tokens.push({ type: 'operator', text: two });
      i += 2;
      continue;
    }

    if ('+-*/%=<>!&|'.includes(ch)) {
      tokens.push({ type: 'operator', text: ch });
      i++;
      continue;
    }

    tokens.push({ type: 'plain', text: ch });
    i++;
  }

  return tokens;
}

export function countAstNodes(node) {
  if (!node || typeof node !== 'object') return 0;
  let count = node.type ? 1 : 0;
  for (const val of Object.values(node)) {
    if (Array.isArray(val)) {
      count += val.reduce((acc, item) => acc + countAstNodes(item), 0);
    } else if (val && typeof val === 'object') {
      count += countAstNodes(val);
    }
  }
  return count;
}
