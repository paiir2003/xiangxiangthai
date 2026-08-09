import { contentService } from "./services/content-service";

App({
  onLaunch() {
    contentService.getBundle();
  },
});
