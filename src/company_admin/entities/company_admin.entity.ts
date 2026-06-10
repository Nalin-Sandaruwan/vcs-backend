import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	CreateDateColumn,
	UpdateDateColumn,
	OneToMany,
	ManyToOne,
	JoinColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { BusinessCategory } from '../../business-categories/entities/business-category.entity';
import { Company } from '../../company/entities/company.entity';
import { VcsAdmin } from '../../vcs_admin/entities/vcs-admin.entity';
import { MarketplaceMainCategory } from '../../marketplace-categories/entities/marketplace-main-category.entity';
import { MarketplaceSubCategory } from '../../marketplace-categories/entities/marketplace-sub-category.entity';
import { ProductMainCategory } from '../../product-categories/entities/product-main-category.entity';
import { ProductSubCategory } from '../../product-categories/entities/product-sub-category.entity';

export enum UserRole {
	COMPANY_ADMIN = 'Company_Admin',
}



@Entity('company_admins')
export class CompanyAdmin {
	@ApiProperty({ example: 1, description: 'Company admin primary key' })
	@PrimaryGeneratedColumn()
	id!: string;

	@Column({ name: 'first_name', type: 'varchar', length: 100, nullable: true })
	firstName!: string;

	@Column({ name: 'last_name', type: 'varchar', length: 100, nullable: true })
	lastName!: string;

	@Column({ type: 'varchar', length: 255, unique: true })
	email!: string;

	@Column({ name: 'email_verification', type: 'boolean', default: false })
	emailVerification!: boolean;

	@Column({ name: 'phone_number', type: 'varchar', length: 20, nullable: true })
	phoneNumber!: string;

	@ApiHideProperty()
	@Exclude()
	@Column({
		name: 'password_hash',
		type: 'varchar',
		length: 255,
		select: false,
	})
	passwordHash!: string;

	@ApiHideProperty()
	@Exclude()
	@Column({
		name: 'refresh_token_hash',
		type: 'varchar',
		length: 255,
		nullable: true,
		select: false,
	})
	refreshTokenHash!: string | null;

	@ApiHideProperty()
	@Exclude()
	@Column({
		name: 'password_reset_token_hash',
		type: 'varchar',
		length: 255,
		nullable: true,
		select: false,
	})
	passwordResetTokenHash!: string | null;

	@Column({
		name: 'password_reset_expires',
		type: 'timestamp',
		nullable: true,
	})
	passwordResetExpires!: Date | null;

	@Column({
		type: 'enum',
		enum: UserRole,
		default: UserRole.COMPANY_ADMIN,
	})
	role!: UserRole;

	@Column({ name: 'is_active', type: 'boolean', default: true })
	isActive!: boolean;

	@CreateDateColumn({ name: 'created_at' })
	createdAt!: Date;

	@UpdateDateColumn({ name: 'updated_at' })
	updatedAt!: Date;

	@Column({ name: 'logged_at', type: 'timestamp', nullable: true })
	loggedAt!: Date;

	@ManyToOne(() => VcsAdmin, { nullable: true, onDelete: 'SET NULL' })
	@JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
	createdBy!: VcsAdmin | null;

	@ManyToOne(() => VcsAdmin, { nullable: true, onDelete: 'SET NULL' })
	@JoinColumn({ name: 'updated_by', referencedColumnName: 'id' })
	updatedBy!: VcsAdmin | null;

	@OneToMany(
		() => BusinessCategory,
		(businessCategory) => businessCategory.createdBy,
	)
	businessCategories!: BusinessCategory[];

	@OneToMany(() => Company, (company) => company.createdBy)
	companies!: Company[];

	@OneToMany(
		() => MarketplaceMainCategory,
		(category) => category.createdBy,
	)
	marketplaceMainCategories!: MarketplaceMainCategory[];

	@OneToMany(
		() => MarketplaceSubCategory,
		(category) => category.createdBy,
	)
	marketplaceSubCategories!: MarketplaceSubCategory[];

	@OneToMany(
		() => ProductMainCategory,
		(category) => category.createdBy,
	)
	productMainCategories!: ProductMainCategory[];

	@OneToMany(
		() => ProductSubCategory,
		(category) => category.createdBy,
	)
	productSubCategories!: ProductSubCategory[];

	@ManyToOne(() => Company, (company) => company.admins, { nullable: true, onDelete: 'SET NULL' })
	@JoinColumn({ name: 'company_code', referencedColumnName: 'companyCode' })
	company!: Company | null;
}
