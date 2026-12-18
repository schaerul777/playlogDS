<script setup lang="ts">
import { onMounted, ref } from "vue"
import { Button } from "@workspace/ui-vue/components/button"
import ButtonSection from "./sections/ButtonSection.vue"
import FormsSection from "./sections/FormsSection.vue"
import SelectFieldSection from "./sections/SelectFieldSection.vue"
import Batch3Section from "./sections/Batch3Section.vue"
import OverlaysSection from "./sections/OverlaysSection.vue"
import MenusSection from "./sections/MenusSection.vue"
import ToastSection from "./sections/ToastSection.vue"
import NavSection from "./sections/NavSection.vue"
import MenubarCommandSection from "./sections/MenubarCommandSection.vue"
import DialogSection from "./sections/DialogSection.vue"
import SidebarSection from "./sections/SidebarSection.vue"
import DisplaySection from "./sections/DisplaySection.vue"
import Display2Section from "./sections/Display2Section.vue"
import Display3Section from "./sections/Display3Section.vue"
import Display4Section from "./sections/Display4Section.vue"
import Display5Section from "./sections/Display5Section.vue"
import OtpSection from "./sections/OtpSection.vue"
import DrawerSection from "./sections/DrawerSection.vue"
import DateSection from "./sections/DateSection.vue"
import InputSection from "./sections/InputSection.vue"
import ChartsSection from "./sections/ChartsSection.vue"
import ChatSection from "./sections/ChatSection.vue"
import AiSection from "./sections/AiSection.vue"
import AgentSection from "./sections/AgentSection.vue"
import TreeSelectSection from "./sections/TreeSelectSection.vue"

// Dark mode is the .dark class on <html> (same as the React playground). `?theme=dark` starts dark.
const dark = ref(false)
function apply(value: boolean) {
  dark.value = value
  document.documentElement.classList.toggle("dark", value)
}
onMounted(() => apply(new URLSearchParams(location.search).get("theme") === "dark"))
</script>

<template>
  <main class="mx-auto flex max-w-4xl flex-col gap-12 p-6 text-body-sm">
    <header class="flex items-center justify-between gap-4">
      <h1 class="text-h1 text-ink-heading">Playlog UI (Vue): pilot</h1>
      <Button variant="outline" :aria-pressed="dark" @click="apply(!dark)">
        {{ dark ? "Dark" : "Light" }} mode
      </Button>
    </header>
    <ButtonSection />
    <InputSection />
    <FormsSection />
    <SelectFieldSection />
    <Batch3Section />
    <DialogSection />
    <OverlaysSection />
    <MenusSection />
    <ToastSection />
    <NavSection />
    <MenubarCommandSection />
    <SidebarSection />
    <DisplaySection />
    <Display2Section />
    <Display3Section />
    <Display4Section />
    <Display5Section />
    <OtpSection />
    <DrawerSection />
    <DateSection />
    <TreeSelectSection />
    <ChartsSection />
    <ChatSection />
    <AiSection />
    <AgentSection />
  </main>
</template>
