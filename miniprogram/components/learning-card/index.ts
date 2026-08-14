Component({
  properties: {
    item: { type: Object, value: null },
    variant: { type: Object, value: null },
    breakdown: { type: Array, value: [] },
    audioState: { type: String, value: "idle" },
    audioSpeed: { type: String, value: "" },
  },

  methods: {
    play(event: { currentTarget: { dataset: { speed: "normal" | "slow" } } }) {
      this.triggerEvent("play", { speed: event.currentTarget.dataset.speed });
    },
  },
});
