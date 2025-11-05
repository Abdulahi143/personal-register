// AppRoutes.js
import Slides from "./components/Slides";
import { Home } from "./components/Home";

const AppRoutes = [
  {
    index: true,         // root path "/"
    element: <Slides />
  },
  {
    path: "/crud-operations",
    element: <Home />
  }
];

export default AppRoutes;
