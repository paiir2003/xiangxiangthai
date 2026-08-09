Component({
  properties: {
    item: { type: Object, value: null },
    variant: { type: Object, value: null },
    favorite: { type: Boolean, value: false },
    learningState: { type: String, value: "" },
  },

  data: {
    revealed: false,
  },

  observers: {
    "item.id"() {
      this.setData({ revealed: false });
    },
  },

  methods: {
    reveal() {
      this.setData({ revealed: true });
    },

    play(event: { currentTarget: { dataset: { speed: "normal" | "slow" } } }) {
      this.triggerEvent("play", { speed: event.currentTarget.dataset.speed });
    },

    toggleFavorite() {
      this.triggerEvent("favorite");
    },

    mark(event: { currentTarget: { dataset: { state: "known" | "review" } } }) {
      this.triggerEvent("mark", { state: event.currentTarget.dataset.state });
    },
  },
});
