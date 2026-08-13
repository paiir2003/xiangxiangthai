Component({
  properties: {
    item: { type: Object, value: null },
    variant: { type: Object, value: null },
    breakdown: { type: Array, value: [] },
    favorite: { type: Boolean, value: false },
  },

  methods: {
    play() {
      this.triggerEvent("play");
    },

    toggleFavorite() {
      this.triggerEvent("favorite");
    },
  },
});
