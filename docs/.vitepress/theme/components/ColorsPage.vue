<script setup>
// The Colors page: every color that carries a meaning in our apps, one card each. Shades are read from the
// IMIN design tokens named in docs/data/colors.yaml, so they always match the apps, in light and dark mode.
import { useData } from 'vitepress';
import Glyph from './Glyph.vue';
import HeroArt from './HeroArt.vue';
import ChangeBadge from './ChangeBadge.vue';
import { useDictionary } from '../useDictionary.js';
const d = useDictionary();
const { theme } = useData();
const v = (t) => `var(--${t})`;

</script>
<template>
  <section class="id-hero">
    <div class="id-wrap">
      <HeroArt kind="colors" />
      <h1 class="id-h1">What does this color mean?</h1>
      <p class="id-lede">Our apps use a few colors to tell you something. Each one has one meaning, the same in every app.</p>
    </div>
  </section>

  <div class="id-wrap" style="padding-top:var(--space-6);padding-bottom:var(--space-16)">
    <div class="id-colors">
      <article v-for="c in d.colors" :id="c.id" :key="c.id" class="card id-color" :style="{ '--c': v(c.token), '--c-tint': v(c.tint), '--c-ink': v(c.ink) }" :aria-labelledby="'id-color-' + c.id">
        <div class="id-color__band">
          <span class="id-color__sample"><Glyph :name="c.icon" :size="14" :sw="2.25" />{{ c.example }}</span>
        </div>
        <div class="id-color__body">
          <div class="id-color__name">
            <span>{{ c.name }}</span>
            <span v-if="d.isColorChanged(c)" class="id-tip" :data-tip="d.colorChangedTip(c)"><ChangeBadge /><span class="sr-only">{{ d.colorChangedTip(c) }}.</span></span>
          </div>
          <h2 :id="'id-color-' + c.id" class="id-color__means">{{ c.means }}</h2>
          <p class="id-color__desc">{{ c.description }}</p>

          <dl class="id-color__facts">
            <dt>You’ll see it on</dt><dd>{{ c.seenOn.join(' · ') }}</dd>
            <dt>Not used for</dt><dd>{{ c.notFor }}</dd>
          </dl>

          <div v-for="m in c.changes" :key="m.app" :class="['id-color__change', !d.isRecent(m) && 'id-color__change--past']">
            <ChangeBadge v-if="d.isRecent(m)" />
            <span>In {{ d.appName(m.app) }} it used to mean “{{ m.was }}”. For that, you’ll now see
              <a :href="'#' + m.nowColor"><span class="id-color__dot" :style="{ background: v(d.color(m.nowColor).token) }"></span>{{ d.color(m.nowColor).name.toLowerCase() }}</a>.</span>
          </div>

          <div v-if="c.confusedWith.length" class="id-color__foot">
            <span class="id-color__confuse"><span class="id-color__confuse-label">Don’t confuse with</span><span class="id-color__pills">
              <a v-for="o in c.confusedWith" :key="o" class="id-color__pill" :href="'#' + o" :title="'Not to be confused with ' + d.color(o).name">
                <span class="id-color__dot" :style="{ background: v(d.color(o).token) }"></span>{{ d.color(o).name }}
              </a>
            </span></span>
          </div>
        </div>
      </article>
    </div>
    <p class="muted" style="margin-top:var(--space-6);font-size:var(--text-sm)">Seeing a color used for something else? <a class="linkish" :href="theme.reportUrl">Report a mismatch</a>.</p>
  </div>
</template>
