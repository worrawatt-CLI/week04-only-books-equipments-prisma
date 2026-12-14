import { Controller, Get, Headers, Param, Query } from '@nestjs/common';

@Controller('demo')
export class DemoController {
  @Get('types/:id')
  showTypes(
    @Param('id') id: unknown,
    @Query('page') page: unknown,
    @Headers('accept-language') lang?: string,
  ) {
    return {
      id,
      idType: typeof id,
      page,
      pageType: typeof page,
      acceptLanguage: lang,
    };
  }
}
