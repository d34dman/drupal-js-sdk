<?php

/**
 * @file
 * Installs the modules and creates the content for the tests, see setup.sh.
 *
 * Runs in the web folder of the site.
 */

use Drupal\Core\DrupalKernel;
use Drupal\menu_link_content\Entity\MenuLinkContent;
use Drupal\rest\Entity\RestResourceConfig;
use Drupal\user\Entity\Role;
use Drupal\user\Entity\User;
use Symfony\Component\HttpFoundation\Request;

$autoloader = require getcwd() . '/autoload.php';
$request = Request::create('http://localhost/');
$kernel = DrupalKernel::createFromRequest($request, $autoloader, 'prod');
$kernel->boot();
$kernel->preHandle($request);

\Drupal::service('module_installer')->install([
  'sdk_test',
  'rest',
  'basic_auth',
  'menu_link_content',
  'jsonapi',
]);

\Drupal::configFactory()->getEditable('system.feature_flags')->set('linkset_endpoint', TRUE)->save();
\Drupal::configFactory()->getEditable('jsonapi.settings')->set('read_only', FALSE)->save();
\Drupal::configFactory()->getEditable('user.settings')
  ->set('register', 'visitors')
  ->set('verify_mail', FALSE)
  ->set('notify.register_no_approval_required', FALSE)
  ->save();
// Many tests log in with a wrong password.
\Drupal::configFactory()->getEditable('user.flood')->set('ip_limit', 10000)->set('user_limit', 10000)->save();
// There is no mail server.
\Drupal::configFactory()->getEditable('system.mail')->set('interface.default', 'test_mail_collector')->save();

RestResourceConfig::create([
  'id' => 'user_registration',
  'granularity' => 'resource',
  'configuration' => [
    'methods' => ['POST'],
    'formats' => ['json'],
    'authentication' => ['cookie'],
  ],
])->save();
Role::load('anonymous')->grantPermission('restful post user_registration')->save();

User::create(['name' => 'älice', 'pass' => 'päss', 'mail' => 'alice@example.com', 'status' => 1])->save();

$parent = MenuLinkContent::create([
  'title' => 'Parent',
  'link' => 'internal:/user/login',
  'menu_name' => 'main',
  'expanded' => TRUE,
]);
$parent->save();
MenuLinkContent::create([
  'title' => 'Child',
  'link' => 'https://example.com/',
  'menu_name' => 'main',
  'parent' => $parent->getPluginId(),
])->save();

drupal_flush_all_caches();
