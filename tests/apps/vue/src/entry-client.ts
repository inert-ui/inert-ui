import { createSSRApp } from "vue";
import App from "./App.vue";

// Vue logs a hydration mismatch, and the tests read the console.
createSSRApp(App).mount("#root");
document.documentElement.dataset.hydrated = "true";
