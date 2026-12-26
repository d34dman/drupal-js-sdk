<?php

declare(strict_types=1);

namespace Drupal\sdk_test\Controller;

use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * Returns what it received.
 */
final class EchoController extends ControllerBase {

  /**
   * Returns the request and the user.
   */
  public function echo(Request $request): JsonResponse {
    return new JsonResponse([
      'method' => $request->getMethod(),
      'query' => $request->query->all(),
      'body' => json_decode($request->getContent(), TRUE),
      'form' => $request->request->all(),
      'files' => array_map(fn ($file) => $file->getClientOriginalName(), $request->files->all()),
      'user' => $this->currentUser()->getAccountName(),
    ]);
  }

  /**
   * Returns the token for the logout.
   */
  public function logoutToken(): JsonResponse {
    // phpcs:ignore DrupalPractice.Objects.GlobalDrupal.GlobalDrupal
    return new JsonResponse(\Drupal::csrfToken()->get('user/logout'));
  }

}
