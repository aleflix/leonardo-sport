import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateSportNewsDto } from './dto/create-sport-news.dto';
import { UpdateSportNewsDto } from './dto/update-sport-news.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  @Get()
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get('news/all')
  @UseGuards(JwtAuthGuard)
  findAllNews(@Query('categoryId') categoryId?: string) {
    return this.categoriesService.findAllNews(categoryId ? +categoryId : undefined);
  }

  @Get('news/:id')
  @UseGuards(JwtAuthGuard)
  findOneNews(@Param('id') id: string) {
    return this.categoriesService.findOneNews(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoriesService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCategoryDto: UpdateCategoryDto) {
    return this.categoriesService.update(+id, updateCategoryDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(+id);
  }

  // News Endpoints
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'sport_champion')
  @Post('news')
  createNews(@Body() createDto: CreateSportNewsDto, @Request() req) {
    return this.categoriesService.createNews(createDto, req.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'sport_champion')
  @Patch('news/:id')
  updateNews(
    @Param('id') id: string,
    @Body() updateDto: UpdateSportNewsDto,
    @Request() req,
  ) {
    return this.categoriesService.updateNews(id, updateDto, req.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'sport_champion')
  @Delete('news/:id')
  removeNews(@Param('id') id: string, @Request() req) {
    return this.categoriesService.removeNews(id, req.user);
  }
}
