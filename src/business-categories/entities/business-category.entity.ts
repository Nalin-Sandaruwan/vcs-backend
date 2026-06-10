import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { VcsAdmin } from '../../vcs_admin/entities/vcs-admin.entity';
import { Company } from '../../company/entities/company.entity';

@Entity('business_categories')
export class BusinessCategory {
  @ApiProperty({ example: 'BS001', description: 'Business category code' })
  @PrimaryColumn({ name: 'id', type: 'varchar', length: 10 })
  id!: string;

  @Column({ name: 'category_name', type: 'varchar', length: 150 })
  categoryName!: string;

  @Column({
    name: 'category_description',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  categoryDescription!: string | null;

  @ManyToOne(() => VcsAdmin, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
  createdBy!: VcsAdmin;

  @OneToMany(() => Company, (company) => company.businessCategory)
  companies!: Company[];
}
