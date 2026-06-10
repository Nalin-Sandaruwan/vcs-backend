import { Injectable, UnauthorizedException } from '@nestjs/common';
import { VcsAdminService } from '../../vcs_admin/vcs-admin.service';
import { CompanyAdminService } from '../../company_admin/company_admin.service';

@Injectable()
export class IdentityResolverService {
  constructor(
    private readonly vcsAdminService: VcsAdminService,
    private readonly companyAdminService: CompanyAdminService,
  ) {}

  /**
   * Search for a user across multiple tables by email.
   * Returns a generic user representation along with their resolved role/type.
   */
  async findUserByEmail(email: string) {
    // 1. Search VCS admins first
    const vcsUser = await this.vcsAdminService.findByEmail(email);
    if (vcsUser) {
      return {
        user: vcsUser,
        id: vcsUser.id,
        role: vcsUser.role, // 'VCS_Admin'
      };
    }

    // 2. Search CompanyAdminService
    const companyAdmin = await this.companyAdminService.findByEmail(email);
    if (companyAdmin) {
      return {
        user: {
          ...companyAdmin,
          uid: companyAdmin.id,
        },
        id: companyAdmin.id,
        role: companyAdmin.role, // 'Company_Admin'
      };
    }

    return null;
  }

  /**
   * Find a user by their unique ID and designated role.
   */
  async findUserByIdAndRole(id: string, role: string) {
    if (role === 'VCS_Admin') {
      const user = await this.vcsAdminService.findOne(id);
      return {
        ...user,
        role: 'VCS_Admin',
        uid: user.id,
      };
    } else if (role === 'Company_Admin') {
      const user = await this.companyAdminService.findOne(id);
      return {
        ...user,
        role: 'Company_Admin',
        uid: user.id,
      };
    }
    throw new UnauthorizedException(`Unsupported authentication role: ${role}`);
  }

  /**
   * Find a user by ID and role specifically selecting the refresh token hash.
   */
  async findOneWithRefreshToken(id: string, role: string) {
    if (role === 'VCS_Admin') {
      const user = await this.vcsAdminService.findOneWithRefreshToken(id);
      return user ? { ...user, role: 'VCS_Admin', uid: user.id } : null;
    } else if (role === 'Company_Admin') {
      const user = await this.companyAdminService.findOneWithRefreshToken(id);
      return user ? { ...user, role: 'Company_Admin', uid: user.id } : null;
    }
    return null;
  }

  /**
   * Update the refresh token for a user in their specific repository.
   */
  async updateRefreshToken(id: string, role: string, refreshToken: string | null) {
    if (role === 'VCS_Admin') {
      await this.vcsAdminService.updateRefreshToken(id, refreshToken);
    } else if (role === 'Company_Admin') {
      await this.companyAdminService.updateRefreshToken(id, refreshToken);
    }
  }
}
