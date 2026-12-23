"use client";

import { useCallback, useEffect, useState } from "react";
import { reqGetSkills } from "./request";

// Skill names shared by all users
export default function useSkillOptions() {
  const [names, setNames] = useState<string[]>([]);

  const reload = useCallback(async () => {
    try {
      const { data } = await reqGetSkills();
      setNames(data.map((s) => s.skillName).filter(Boolean));
    } catch (error) {
      console.error("Failed to load skills:", error);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { names, reload };
}
