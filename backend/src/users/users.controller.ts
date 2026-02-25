import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateCandidacyDto } from './dto/create-candidacy.dto';
import { ReviewCandidacyDto } from './dto/review-candidacy.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get(':id/with-bookings')
  findOneWithBookings(@Param('id') id: string) {
    return this.usersService.findWithBookings(id);
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req: any) {
    return this.usersService.findOne(req.user.userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('candidacy/my')
  getMyCandidacy(@Request() req: any) {
    return this.usersService.getUserCandidacy(req.user.userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('candidacy/all')
  getAllCandidacies() {
    return this.usersService.getAllCandidacies();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('candidacy/:id')
  getCandidacy(@Param('id') id: string) {
    return this.usersService.getCandidacy(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('candidacy/:id/review')
  reviewCandidacy(
    @Param('id') id: string,
    @Body() reviewCandidacyDto: ReviewCandidacyDto,
    @Request() req: any,
  ) {
    return this.usersService.reviewCandidacy(id, reviewCandidacyDto, req.user.userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post(':id/toggle-active')
  toggleActive(@Param('id') id: string) {
    return this.usersService.toggleActiveStatus(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post(':id/update-role')
  updateRole(@Param('id') id: string, @Body('role') role: string) {
    return this.usersService.updateRole(id, role);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post(':id/reset-password')
  resetPassword(@Param('id') id: string, @Body('password') password: string) {
    return this.usersService.resetPassword(id, password);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('candidacy/submit')
  submitCandidacy(@Request() req: any, @Body() createCandidacyDto: CreateCandidacyDto) {
    return this.usersService.submitCandidacy(req.user.userId, createCandidacyDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req: any,
  ) {
    // Basic security: only admin or the user themselves can update
    if (req.user.role !== 'admin' && req.user.userId !== id) {
      throw new ForbiddenException('Non hai i permessi per modificare questo profilo');
    }
    return this.usersService.update(id, updateUserDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post(':id/managed-categories/:categoryId')
  addManagedCategory(
    @Param('id') id: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.usersService.addManagedCategory(id, +categoryId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id/managed-categories/:categoryId')
  removeManagedCategory(
    @Param('id') id: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.usersService.removeManagedCategory(id, +categoryId);
  }
}