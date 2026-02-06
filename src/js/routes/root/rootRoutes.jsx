import React from "react";

import PanelLayout  from "@/layouts/PanelLayout";

const PanelPage = React.lazy(() => import("@/modules/panel/PanelPage"));

export const order = 30;

export const buildRoutes = (t) => ([
    {
      path: "/panel",
      layout: PanelLayout,
      component: PanelPage,
      menuName: t("panel"),
      menuIcon: "bi bi-cloud-upload",
      hiddenFromMenu: true
    }
  ]
);

export default buildRoutes;
