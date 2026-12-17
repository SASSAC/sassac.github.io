---
title: 너비 우선 탐색(BFS)의 방문 순서
description: 큐의 상태를 한 단계씩 확인하며 BFS가 가까운 정점부터 방문하는 이유를 살펴봅니다.
date: 2026-12-16 09:00:00 +0900
last_modified_at: 2026-12-17 09:00:00 +0900
categories: [컴퓨터 과학, 알고리즘]
tags: [bfs, graph, queue]
math: true
mermaid: true
custom_css: [breadth-first-search.css]
custom_js: [breadth-first-search.js]
---

너비 우선 탐색은 시작 정점에서 한 간선으로 갈 수 있는 정점부터 방문합니다. 먼저 발견한 정점을 먼저 처리하는 큐를 쓰면 가중치가 없는 그래프에서 시작점으로부터 거리가 가까운 순서대로 정점을 방문할 수 있습니다.

## 큐로 탐색 순서 확인하기

예제에서는 A에서 시작하고 이웃 정점을 알파벳순으로 큐에 넣습니다. B와 C가 모두 D에 연결되어 있어도, 큐에 넣는 순간 발견 여부를 기록하면 D는 한 번만 들어갑니다.

```mermaid
flowchart LR
  A --> B
  A --> C
  B --> D
  C --> D
```

<section class="bfs-demo" data-bfs-demo aria-label="BFS 단계별 실행" hidden>
  <dl>
    <div><dt>대기열</dt><dd data-bfs-queue>A</dd></div>
    <div><dt>방문 순서</dt><dd data-bfs-visited>없음</dd></div>
  </dl>
  <p data-bfs-status role="status">A부터 시작합니다.</p>
  <button type="button" data-bfs-next>다음 단계</button>
  <button type="button" data-bfs-reset>초기화</button>
</section>

## 거리와 방문 순서

| 정점 | 거리 | 방문 순서 |
| :--- | ---: | ---: |
| A | 0 | 1 |
| B | 1 | 2 |
| C | 1 | 3 |
| D | 2 | 4 |
{: .bfs-table }

![시작점 A에서 B와 C를 지나 D에 도달하는 세 거리 단계](/assets/img/posts/breadth-first-search/layers.png){: width="900" height="320" }
_같은 거리에 있는 B와 C의 처리 순서는 이웃을 큐에 넣는 순서로 결정됩니다._

인접 리스트를 쓰면 각 정점은 최대 한 번 큐에 들어가고, 각 간선은 최대 한 번 검사됩니다. 정점과 간선의 집합을 각각 $$V$$와 $$E$$라고 할 때 시간 복잡도는 다음과 같습니다.

$$
T(V, E) = O(|V| + |E|)
$$

## Python 구현

```python
from collections import deque


def bfs(graph, start):
    queue = deque([start])
    discovered = {start}
    order = []

    while queue:
        vertex = queue.popleft()
        order.append(vertex)

        for neighbor in graph.get(vertex, ()):
            if neighbor not in discovered:
                discovered.add(neighbor)
                queue.append(neighbor)

    return order
```

`discovered`는 큐에 들어간 정점을 기록하고, `order`는 큐에서 꺼낸 순서를 기록합니다. 시작점에서 도달할 수 없는 정점은 결과에 포함되지 않습니다.
