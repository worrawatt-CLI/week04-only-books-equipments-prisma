import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { BooksModule } from './books/books.module.js';
import { DemoController } from './demo/demo.controller.js';
import { EquipmentsModule } from './equipments/equipments.module.js';
import { MenusModule } from './menus/menus.module.js';

@Module({
  imports: [BooksModule, EquipmentsModule, MenusModule, BookingsModule],
  controllers: [AppController, DemoController],
  providers: [AppService],
})
export class AppModule {}
