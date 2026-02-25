import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Site } from './entities/site.entity';

@Injectable()
export class SitesService {
  constructor(
    @InjectRepository(Site)
    private sitesRepository: Repository<Site>,
  ) {}

  findAll() {
    return this.sitesRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  findOne(id: number) {
    return this.sitesRepository.findOne({ where: { id } });
  }

  create(siteData: Partial<Site>) {
    const site = this.sitesRepository.create(siteData);
    return this.sitesRepository.save(site);
  }
}
