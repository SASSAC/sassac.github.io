(() => {
  const graph = { A: ["B", "C"], B: ["D"], C: ["D"], D: [] };

  document.querySelectorAll("[data-bfs-demo]").forEach((demo) => {
    const queueDisplay = demo.querySelector("[data-bfs-queue]");
    const visitedDisplay = demo.querySelector("[data-bfs-visited]");
    const status = demo.querySelector("[data-bfs-status]");
    const nextButton = demo.querySelector("[data-bfs-next]");
    const resetButton = demo.querySelector("[data-bfs-reset]");
    const queue = [];
    const visited = [];
    const discovered = new Set();

    function render(message) {
      queueDisplay.textContent = queue.join(" → ") || "없음";
      visitedDisplay.textContent = visited.join(" → ") || "없음";
      status.textContent = message;
      nextButton.disabled = queue.length === 0;
    }

    nextButton.addEventListener("click", () => {
      const vertex = queue.shift();
      visited.push(vertex);

      for (const neighbor of graph[vertex]) {
        if (!discovered.has(neighbor)) {
          discovered.add(neighbor);
          queue.push(neighbor);
        }
      }

      render(`${vertex} 방문.${queue.length === 0 ? " 탐색을 완료했습니다." : ""}`);
    });

    function reset() {
      queue.splice(0, queue.length, "A");
      visited.length = 0;
      discovered.clear();
      discovered.add("A");
      render("A부터 시작합니다.");
    }

    resetButton.addEventListener("click", reset);
    reset();
    demo.hidden = false;
  });
})();
