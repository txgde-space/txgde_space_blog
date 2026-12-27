import type { Label } from './component';
import { safeURL, validateIcon } from './config.ts';

export type ProjectIcon =
  'book' | 'prism' | 'circuit' | 'clock' | 'block' | 'compass' | 'beacon' | 'ore' | 'portal';
export type Project = {
  name: string;
  url: string;
  shortName?: string;
  label?: Label;
  icon?: string;
  description?: string;
};
export type Projects = {
  github?: string;
  limit?: number;
  interval?: number;
  items?: Project[];
  fallback?: Project[];
};
type Repository = {
  name: string;
  description?: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
};

// Run in Astro's frontmatter only. An explicit list never contacts GitHub.
export async function resolveProjects(config?: Projects, request = fetch): Promise<Project[]> {
  if (!config) return [];
  const { items, github, limit = items?.length || 8, fallback = [], interval = 6 } = config;
  if (!Number.isInteger(limit) || limit < 1) throw Error('projects.limit 应为正整数');
  if (!Number.isFinite(interval) || interval < 0) throw Error('projects.interval 应为非负秒数');
  function validate(project: Project) {
    if (!project.name.trim()) throw Error('展示框需要项目名称');
    safeURL(project.url);
    validateIcon(project.icon);
    return project;
  }
  if (items) return items.slice(0, limit).map(validate);
  if (!github) return [];
  if (!/^[a-z0-9-]+$/i.test(github)) throw Error('projects.github 需要 GitHub 用户名');
  const defaults = fallback.map(validate);
  try {
    const response = await request(
      'https://api.github.com/users/' + github + '/repos?sort=pushed&direction=desc&per_page=100',
      { signal: AbortSignal.timeout(4000), headers: { Accept: 'application/vnd.github+json' } },
    );
    if (!response.ok) throw Error('GitHub HTTP ' + response.status);
    const repos: Repository[] = await response.json();
    return repos
      .filter((r) => !r.fork && !r.archived && !r.private)
      .slice(0, limit)
      .map((repo) => {
        const url = 'https://github.com/' + github + '/' + encodeURIComponent(repo.name);
        const custom = defaults.find((p) => p.url.toLowerCase() === url.toLowerCase());
        return custom ?? { name: repo.name, url, description: repo.description ?? '' };
      });
  } catch (error) {
    console.warn('GitHub 项目列表暂不可用，使用本地配置。', String(error));
    return defaults.slice(0, limit);
  }
}

// Each static route renders a room. Share the in-flight request within a build.
const projectLists = new WeakMap<Projects, Promise<Project[]>>();
export function roomProjects(config?: Projects) {
  if (!config) return [];
  let pending = projectLists.get(config);
  if (!pending) {
    pending = resolveProjects(config);
    projectLists.set(config, pending);
  }
  return pending;
}
