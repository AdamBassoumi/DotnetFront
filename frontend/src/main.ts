import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, TitleStrategy } from '@angular/router';

import { AppComponent } from './app/app.component';
import { errorInterceptor } from './app/core/error.interceptor';
import { PageTitle } from './app/core/page-title';
import { demoApi } from './app/demo/demo-api';
import { routes } from './app/routes';
import { environment } from './environments/environment';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors(environment.demo ? [errorInterceptor, demoApi] : [errorInterceptor])),
    provideRouter(routes),
    { provide: TitleStrategy, useClass: PageTitle },
  ],
}).catch((error) => console.error(error));
