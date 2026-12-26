import { DrupalError } from "./error";
import { encodeSegment, type Http } from "./http";

export interface MenuItem {
  /** The position in the menu, for example "0.1". */
  id: string;
  name: string;
  href: string;
  /** 1 for the first level. */
  level: number;
  items: MenuItem[];
}

interface Linkset {
  linkset?: {
    item?: {
      href?: string;
      title?: string;
      /** The position, for example ["0", "1"]: the second item below the first one. */
      hierarchy?: string[];
    }[];
  }[];
}

export class Menu {
  private readonly http: Http;

  constructor(http: Http) {
    this.http = http;
  }

  /** Returns the items of a menu as a tree. */
  async getMenu(name: string): Promise<MenuItem[]> {
    let data: Linkset | null;
    try {
      data = await this.http.request<Linkset | null>(`/system/menu/${encodeSegment(name)}/linkset`);
    } catch (error) {
      if (!(error instanceof DrupalError) || error.status !== 404) throw error;
      throw new DrupalError(
        `There is no menu "${name}", or the menu endpoint is off. Turn it on at /admin/config/services/linkset.`,
        { status: 404, data: error.data, cause: error }
      );
    }
    const items = data?.linkset?.[0]?.item;
    if (!Array.isArray(items)) {
      throw new DrupalError(`The answer for the menu "${name}" is not a menu.`, { data });
    }

    const tree: MenuItem[] = [];
    const byPosition = new Map<string, MenuItem>();
    // Parents come before their children.
    items.forEach(({ title = "", href = "", hierarchy = [] }) => {
      const item: MenuItem = {
        id: hierarchy.join("."),
        name: title,
        href,
        level: hierarchy.length,
        items: [],
      };
      byPosition.set(item.id, item);
      const parent = byPosition.get(hierarchy.slice(0, -1).join("."));
      (parent && parent !== item ? parent.items : tree).push(item);
    });
    return tree;
  }
}
