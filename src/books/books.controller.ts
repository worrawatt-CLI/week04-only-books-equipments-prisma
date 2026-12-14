import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { BooksService } from './books.service.js';
import {
  BookIdSchema,
  CreateBookSchema,
  QueryBooksSchema,
  SearchBooksSchema,
  UpdateBookSchema,
  type BookIdDto,
  type CreateBookDto,
  type QueryBooksDto,
  type SearchBooksDto,
  type UpdateBookDto,
} from './schemas/book.schema.js';

@Controller({ path: 'books', version: '1' })
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBooksSchema)) query: QueryBooksDto,
  ) {
    return this.booksService.findAll(query);
  }

  @Get('search')
  async search(
    @Query(new ZodValidationPipe(SearchBooksSchema)) { q }: SearchBooksDto,
  ) {
    return { data: await this.booksService.search(q) };
  }

  @Get(':id')
  findOne(@Param(new ZodValidationPipe(BookIdSchema)) { id }: BookIdDto) {
    return this.booksService.findOne(id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(CreateBookSchema)) dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(BookIdSchema)) { id }: BookIdDto,
    @Body(new ZodValidationPipe(UpdateBookSchema)) dto: UpdateBookDto,
  ) {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(BookIdSchema)) { id }: BookIdDto,
  ): Promise<void> {
    await this.booksService.remove(id);
  }
}
