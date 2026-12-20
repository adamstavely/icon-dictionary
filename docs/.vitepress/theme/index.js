import '@fontsource-variable/inter';
import '@adamstavely/trenchcoat/tokens.css';
import './tokens.css';
import './imin.css';
import './site.css';
import Layout from './Layout.vue';
import AboutStep from './components/AboutStep.vue';
import AboutLookalikes from './components/AboutLookalikes.vue';
import AboutStarStory from './components/AboutStarStory.vue';
import ChangeBadge from './components/ChangeBadge.vue';
import AboutColors from './components/AboutColors.vue';
export default {
  Layout,
  // pieces the About page's markdown can use
  enhanceApp({ app }) {
    app.component('AboutStep', AboutStep);
    app.component('AboutLookalikes', AboutLookalikes);
    app.component('AboutStarStory', AboutStarStory);
    app.component('ChangeBadge', ChangeBadge);
    app.component('AboutColors', AboutColors);
  },
};
