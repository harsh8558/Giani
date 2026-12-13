import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { Requires, RequestContext } from '../../common/access.guard';
import {
  querySchema,
  roleSchema,
  roleQuerySchema,
  userSchema,
} from '@gianis/validators/users';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get()
  @Requires('user.manage')
  @Header('Cache-Control', 'no-store')
  list(@Query() query: unknown) {
    const parsed = querySchema.safeParse(query);
    if (!parsed.success)
      throw new BadRequestException({ code: 'INVALID_QUERY' });
    return this.users.list(parsed.data);
  }
  @Get('roles')
  @Requires('role.manage')
  @Header('Cache-Control', 'no-store')
  roles() {
    return this.users.roles();
  }
  @Get('roles/list')
  @Requires('role.manage')
  @Header('Cache-Control', 'no-store')
  directory(@Query() query: unknown) {
    const result = roleQuerySchema.safeParse(query);
    if (!result.success)
      throw new BadRequestException({ code: 'INVALID_QUERY' });
    return this.users.directory(result.data);
  }
  @Get('history')
  @Requires('user.manage')
  @Header('Cache-Control', 'no-store')
  userHistory(@Req() request: RequestContext, @Query('id') id: unknown) {
    const result = userSchema.shape.id.unwrap().safeParse(id);
    if (!result.success)
      throw new BadRequestException({ code: 'INVALID_QUERY' });
    return this.users.history(request.principal, 'User', result.data);
  }
  @Get('roles/history')
  @Requires('role.manage')
  @Header('Cache-Control', 'no-store')
  history(@Req() request: RequestContext, @Query('id') id: unknown) {
    const result = roleSchema.shape.id.unwrap().safeParse(id);
    if (!result.success)
      throw new BadRequestException({ code: 'INVALID_QUERY' });
    return this.users.history(request.principal, 'Role', result.data);
  }
  @Post()
  @Requires('user.manage')
  save(@Req() request: RequestContext, @Body() body: unknown) {
    const parsed = userSchema.safeParse(body);
    if (!parsed.success)
      throw new BadRequestException({ code: 'INVALID_USER' });
    return this.users.saveUser(request.principal, parsed.data);
  }
  @Post('roles')
  @Requires('role.manage')
  saveRole(@Req() request: RequestContext, @Body() body: unknown) {
    const parsed = roleSchema.safeParse(body);
    if (!parsed.success)
      throw new BadRequestException({ code: 'INVALID_ROLE' });
    return this.users.saveRole(request.principal, parsed.data);
  }
}
