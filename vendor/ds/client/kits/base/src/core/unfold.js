class o{#e=new Set;update(n,t){const r=new Set(t);for(const e of n)r.has(e)||this.#e.add(e);return new Set(t.filter(e=>this.#e.has(e)))}}export{o as UnfoldTracker};
