"use client";

import { useEffect, useMemo, useState } from "react";
import { tools } from "@/components/tools";

type ThemeMode = "ocean" | "light";

const ALL = "全部";
const THEME_KEY = "devtools-theme-v1";
const FAVORITES_KEY = "devtools-favorites-v1";

export function ToolboxApp() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [activeId, setActiveId] = useState(tools[0]?.id ?? "");
  const [theme, setTheme] = useState<ThemeMode>("ocean");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [favoritesCollapsed, setFavoritesCollapsed] = useState(true);
  const [ready, setReady] = useState(false);

  const categories = useMemo(() => {
    const grouped = new Map<string, number>();
    for (const tool of tools) {
      grouped.set(tool.category, (grouped.get(tool.category) ?? 0) + 1);
    }
    return [{ name: ALL, count: tools.length }, ...Array.from(grouped, ([name, count]) => ({ name, count }))];
  }, []);

  const categoryNames = useMemo(
    () => categories.filter((item) => item.name !== ALL).map((item) => item.name),
    [categories]
  );

  useEffect(() => {
    setCollapsedSections((current) => {
      const next: Record<string, boolean> = {};
      for (const name of categoryNames) {
        next[name] = current[name] ?? true;
      }
      return next;
    });
  }, [categoryNames]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storedTheme = window.localStorage.getItem(THEME_KEY);
    if (storedTheme === "ocean" || storedTheme === "light") {
      setTheme(storedTheme);
    }

    try {
      const raw = window.localStorage.getItem(FAVORITES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setFavorites(parsed.filter((id) => typeof id === "string"));
        }
      }
    } catch {
      setFavorites([]);
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || typeof window === "undefined") {
      return;
    }
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem(THEME_KEY, theme);
  }, [ready, theme]);

  useEffect(() => {
    if (!ready || typeof window === "undefined") {
      return;
    }
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites, ready]);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const visibleTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const categoryMatch = category === ALL || tool.category === category;
      if (!categoryMatch) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = [tool.title, tool.description, tool.category, ...tool.tags].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  useEffect(() => {
    if (!visibleTools.length) {
      return;
    }
    const exists = visibleTools.some((tool) => tool.id === activeId);
    if (!exists) {
      setActiveId(visibleTools[0].id);
    }
  }, [activeId, visibleTools]);

  const activeTool = visibleTools.find((tool) => tool.id === activeId) ?? visibleTools[0];

  const pinnedTools = useMemo(
    () => visibleTools.filter((tool) => favoriteSet.has(tool.id)),
    [favoriteSet, visibleTools]
  );

  const groupedSections = useMemo(() => {
    const toShow = category === ALL ? categoryNames : [category];
    return toShow
      .map((name) => ({
        name,
        tools: visibleTools.filter((tool) => tool.category === name && !favoriteSet.has(tool.id))
      }))
      .filter((section) => section.tools.length > 0);
  }, [category, categoryNames, favoriteSet, visibleTools]);

  const shownSectionNames = useMemo(() => groupedSections.map((section) => section.name), [groupedSections]);

  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      return [id, ...current];
    });
  };

  const toggleSection = (name: string) => {
    setCollapsedSections((current) => ({ ...current, [name]: !current[name] }));
  };

  const expandVisibleSections = () => {
    setCollapsedSections((current) => {
      const next = { ...current };
      for (const name of shownSectionNames) {
        next[name] = false;
      }
      return next;
    });
    setFavoritesCollapsed(false);
  };

  const collapseVisibleSections = () => {
    setCollapsedSections((current) => {
      const next = { ...current };
      for (const name of shownSectionNames) {
        next[name] = true;
      }
      return next;
    });
    setFavoritesCollapsed(true);
  };

  const handleCategoryChange = (name: string) => {
    setCategory(name);
    if (name !== ALL) {
      setCollapsedSections((current) => ({ ...current, [name]: false }));
    }
  };

  return (
    <main className="page-shell">
      <section className="hero">
        <div>
          <h1>Dev Tools Box</h1>
          <p>打开即用的开发工具箱。支持主题切换、分组浏览、收藏置顶，所有处理都在本地浏览器完成。</p>
        </div>
        <div className="hero-actions">
          <div className="chip">{tools.length} 个工具</div>
          <div className="theme-switch">
            <button
              type="button"
              className={`theme-btn ${theme === "ocean" ? "active" : ""}`}
              onClick={() => setTheme("ocean")}
            >
              深色
            </button>
            <button
              type="button"
              className={`theme-btn ${theme === "light" ? "active" : ""}`}
              onClick={() => setTheme("light")}
            >
              浅色
            </button>
          </div>
        </div>
      </section>

      <section className="panel navigator-panel">
        <div className="navigator-top">
          <input
            className="search"
            type="search"
            placeholder="搜索工具名称、分类或关键字"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="category-tabs">
            {categories.map((item) => (
              <button
                type="button"
                key={item.name}
                className={`btn ${item.name === category ? "primary" : ""}`}
                onClick={() => handleCategoryChange(item.name)}
              >
                {item.name} ({item.count})
              </button>
            ))}
          </div>
          <div className="section-controls">
            <button type="button" className="btn" onClick={expandVisibleSections}>
              展开可见分组
            </button>
            <button type="button" className="btn" onClick={collapseVisibleSections}>
              折叠可见分组
            </button>
          </div>
        </div>

        {visibleTools.length === 0 ? (
          <div className="status empty">没有匹配到工具</div>
        ) : (
          <div className="group-list">
            {pinnedTools.length > 0 ? (
              <section className="group-section">
                <button
                  type="button"
                  className="section-toggle"
                  onClick={() => setFavoritesCollapsed((value) => !value)}
                >
                  <span className={`section-arrow ${favoritesCollapsed ? "" : "open"}`}>▸</span>
                  <h3 className="group-title">收藏置顶</h3>
                  <span className="chip">{pinnedTools.length} 项</span>
                </button>
                {!favoritesCollapsed ? (
                  <div className="tool-grid">
                    {pinnedTools.map((tool) => (
                      <ToolCard
                        key={tool.id}
                        tool={tool}
                        active={activeId === tool.id}
                        favorite={favoriteSet.has(tool.id)}
                        onSelect={() => setActiveId(tool.id)}
                        onToggleFavorite={() => toggleFavorite(tool.id)}
                      />
                    ))}
                  </div>
                ) : null}
              </section>
            ) : null}

            {groupedSections.map((section) => {
              const collapsed = collapsedSections[section.name] ?? true;
              return (
                <section className="group-section" key={section.name}>
                  <button type="button" className="section-toggle" onClick={() => toggleSection(section.name)}>
                    <span className={`section-arrow ${collapsed ? "" : "open"}`}>▸</span>
                    <h3 className="group-title">{section.name}</h3>
                    <span className="chip">{section.tools.length} 项</span>
                  </button>
                  {!collapsed ? (
                    <div className="tool-grid">
                      {section.tools.map((tool) => (
                        <ToolCard
                          key={tool.id}
                          tool={tool}
                          active={activeId === tool.id}
                          favorite={favoriteSet.has(tool.id)}
                          onSelect={() => setActiveId(tool.id)}
                          onToggleFavorite={() => toggleFavorite(tool.id)}
                        />
                      ))}
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel workspace-panel">
        {!activeTool ? (
          <div className="status">请先选择一个工具</div>
        ) : (
          <>
            <h2 className="tool-title">{activeTool.title}</h2>
            <p className="tool-desc">{activeTool.description}</p>
            <div className="meta-row">
              <span className="chip">分类: {activeTool.category}</span>
              {activeTool.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <activeTool.Component />
          </>
        )}
      </section>
    </main>
  );
}

function ToolCard({
  tool,
  active,
  favorite,
  onSelect,
  onToggleFavorite
}: {
  tool: (typeof tools)[number];
  active: boolean;
  favorite: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
}) {
  return (
    <article className={`tool-card ${active ? "active" : ""}`}>
      <button type="button" className="tool-select-btn" onClick={onSelect}>
        <div className="tool-card-head">
          <strong>{tool.title}</strong>
          <span className="tag">{tool.category}</span>
        </div>
        <small>{tool.description}</small>
        <div className="tool-card-tags">
          {tool.tags.slice(0, 3).map((tag) => (
            <span className="tag" key={`${tool.id}-${tag}`}>
              {tag}
            </span>
          ))}
        </div>
      </button>
      <button
        type="button"
        className={`fav-btn ${favorite ? "on" : ""}`}
        onClick={onToggleFavorite}
        aria-label={favorite ? "取消收藏" : "加入收藏"}
        title={favorite ? "取消收藏" : "加入收藏"}
      >
        {favorite ? "★" : "☆"}
      </button>
    </article>
  );
}
