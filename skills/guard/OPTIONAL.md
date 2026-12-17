# Optional Guard notifications

Leave notifications disabled until the repository owner authorizes the exact destination, recurring delivery, visibility, permissions and content. A message reveals the repository name, abbreviated or full commit SHA, counts and run reference. Never send private code, patches, filenames, user details or tokens. The current PR note is visible to everyone with access to the PR. Use only trusted HTTPS destinations controlled or approved by the owner.

Copy scripts/notify.mjs next to the other trusted Guard helpers. Add the following step after comparison in the trusted default-branch paid workflow only. Delete every unused destination line. The owner sets the selected webhook secrets directly in GitHub. Do not read or display their values. For PR notes only, add the last two environment lines and change the paid job permission pull-requests from read to write after explicit permission. Never grant the preview workflow write access.

~~~yaml
      - name: Send approved Guard counts
        if: always() && steps.context.outputs.should_run == 'true'
        env:
          REVIEWED_SHA: ${{ steps.context.outputs.head_sha }}
          CAELO_SLACK_WEBHOOK: ${{ secrets.CAELO_SLACK_WEBHOOK }}
          CAELO_ALERT_URL: ${{ secrets.CAELO_ALERT_URL }}
          CAELO_POST_PR: 'yes'
          GH_TOKEN: ${{ github.token }}
        run: node trusted-guard-config/.github/caelo-guard/notify.mjs
~~~

The helper checks freshness and agreement between both counts files, ignores zero new findings and refuses unknown results. No redirects are followed. An HTTP success confirms acceptance by the endpoint only. Check the destination before claiming receipt. If a run is retried, a destination may receive a duplicate. Keep detailed fix prompts in the private human report. Remove this step, its optional secrets and any extra permission when disabling notifications.
