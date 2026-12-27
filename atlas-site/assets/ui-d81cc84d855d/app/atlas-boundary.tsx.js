/* atlas-boundary.tsx */
"use client";
var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { Fragment, jsx, jsxs } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react-jsx-runtime.js";
import { Component } from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/react.js";
export default class Boundary extends Component {
  constructor() {
    super(...arguments);
    __publicField(this, "state", { failed: false });
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(before) {
    if (this.state.failed && before.at !== this.props.at) this.setState({ failed: false });
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function Reload({ children }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    children,
    " ",
    /* @__PURE__ */ jsx("button", { type: "button", className: "at-key", onClick: () => location.reload(), children: "Reload the page" })
  ] });
}
