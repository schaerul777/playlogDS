<script setup lang="ts">
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@workspace/ui-vue/components/carousel"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@workspace/ui-vue/components/resizable"
</script>

<template>
  <section class="flex flex-col gap-4">
    <h2 class="text-h3 font-bold text-ink-heading">Carousel</h2>
    <div class="px-12">
      <Carousel class="w-full max-w-sm">
        <CarouselContent>
          <CarouselItem v-for="n in 4" :key="n">
            <div class="flex aspect-video items-center justify-center rounded-lg bg-card text-h3 font-bold text-card-foreground ring-1 ring-border">{{ n }}</div>
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>

    <h2 class="text-h3 font-bold text-ink-heading">Resizable</h2>
    <ResizablePanelGroup direction="horizontal" class="max-w-md rounded-lg border border-border">
      <ResizablePanel :default-size="50">
        <div class="flex h-32 items-center justify-center text-body-sm">One</div>
      </ResizablePanel>
      <ResizableHandle with-handle />
      <ResizablePanel :default-size="50">
        <div class="flex h-32 items-center justify-center text-body-sm">Two</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  </section>
</template>
