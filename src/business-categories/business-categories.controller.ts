import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { BusinessCategoriesService } from './business-categories.service';
import { CreateBusinessCategoryDto } from './dto/create-business-category.dto';
import { UpdateBusinessCategoryDto } from './dto/update-business-category.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../user/entities/user.entity';
import { Request } from 'express';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BusinessCategory } from './entities/business-category.entity';

@ApiTags('business-categories')
@Controller('business-categories')
export class BusinessCategoriesController {
  constructor(
    private readonly businessCategoriesService: BusinessCategoriesService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.VCS_ADMIN)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a business category' })
  @ApiCreatedResponse({
    description: 'Created category',
    type: BusinessCategory,
  })
  @ApiBadRequestResponse({ description: 'Invalid input' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  create(
    @Req() req: Request & { user: { uid: string } },
    @Body() createBusinessCategoryDto: CreateBusinessCategoryDto,
  ) {
    const userId = req.user.uid;
    return this.businessCategoriesService.create(
      createBusinessCategoryDto,
      userId,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List business categories' })
  @ApiOkResponse({
    description: 'List of categories',
    type: [BusinessCategory],
  })
  findAll() {
    return this.businessCategoriesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a business category by id' })
  @ApiOkResponse({ description: 'Category found', type: BusinessCategory })
  findOne(@Param('id') id: string) {
    return this.businessCategoriesService.findOne(+id);
  }

  @Patch(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update a business category' })
  @ApiOkResponse({ description: 'Updated category', type: BusinessCategory })
  update(
    @Param('id') id: string,
    @Body() updateBusinessCategoryDto: UpdateBusinessCategoryDto,
  ) {
    return this.businessCategoriesService.update(
      +id,
      updateBusinessCategoryDto,
    );
  }

  @Delete(':id')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Delete a business category' })
  @ApiNoContentResponse({ description: 'Category deleted' })
  remove(@Param('id') id: string) {
    return this.businessCategoriesService.remove(+id);
  }
}
