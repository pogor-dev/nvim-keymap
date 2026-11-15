/* @refresh reload */
import { render } from "solid-js/web";
import App from "./App";
import "./index.css";

// Rendering in its own task, after the bundle has run and built the keymap data, keeps either step
// short enough that a slow phone never sees one long blocking task.
setTimeout(() => render(() => <App />, document.getElementById("root")!), 0);
