import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Res, Request, Query } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CreateEventUpdateDto } from './dto/create-event-update.dto';
import { CreateEventPhotoDto } from './dto/create-event-photo.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import type { Response } from 'express';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'sport_champion')
  @Post()
  create(@Body() createEventDto: CreateEventDto) {
    return this.eventsService.create(createEventDto);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  findAll(
    @Request() req: any,
    @Query('categoryId') categoryId?: string,
    @Query('showAll') showAll?: string
  ) {
    const isShowAll = showAll === 'true';
    const isAdmin = req.user?.role === 'admin';
    // Gli admin vedono sempre tutto se non specificano diversamente, Gli utenti vedono filtrato per i loro siti
    const userSites = (req.user && !isShowAll && !isAdmin) ? req.user.siteIds : undefined;
    
    return this.eventsService.findAll(
      categoryId ? +categoryId : undefined,
      userSites
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Get(':id/calendar')
  async downloadCalendar(@Param('id') id: string, @Res() res: Response) {
    const icsContent = await this.eventsService.generateICS(id);
    res.setHeader('Content-Type', 'text/calendar');
    res.setHeader('Content-Disposition', `attachment; filename="event-${id}.ics"`);
    res.send(icsContent);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get(':id/participants')
  getParticipants(@Param('id') id: string) {
    return this.eventsService.getParticipants(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'sport_champion')
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEventDto: UpdateEventDto) {
    return this.eventsService.update(id, updateEventDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post(':id/close')
  closeEvent(@Param('id') id: string) {
    return this.eventsService.closeEvent(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.eventsService.remove(id);
  }

  // Event Updates (Sport Champion functionality)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('sport_champion', 'admin')
  @Post('updates')
  createEventUpdate(@Body() createEventUpdateDto: CreateEventUpdateDto, @Request() req: any) {
    return this.eventsService.createEventUpdate(createEventUpdateDto, req.user.userId);
  }

  @Get(':id/updates')
  getEventUpdates(@Param('id') eventId: string) {
    return this.eventsService.getEventUpdates(eventId);
  }

  // Event Photos (Sport Champion functionality)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('sport_champion', 'admin')
  @Post('photos')
  createEventPhoto(@Body() createEventPhotoDto: CreateEventPhotoDto, @Request() req: any) {
    return this.eventsService.createEventPhoto(createEventPhotoDto, req.user.userId);
  }

  @Get(':id/photos')
  getEventPhotos(@Param('id') eventId: string) {
    return this.eventsService.getEventPhotos(eventId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('sport_champion', 'admin')
  @Delete('photos/:photoId')
  deleteEventPhoto(@Param('photoId') photoId: string, @Request() req: any) {
    return this.eventsService.deleteEventPhoto(photoId, req.user.userId);
  }
}
