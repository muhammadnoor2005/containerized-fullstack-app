#!/bin/bash
# this removes the podman services from systemd

# stop all podman services
echo "Stopping the podman services..."
systemctl --user stop \
    postgres.service \
    redis.service \
    rabbitmq.service \
    postgres-exporter.service \
    redis-exporter.service \
    node-exporter.service \
    backend.service \
    frontend.service \
    prometheus.service \
    grafana.service

# remove all quadlet definitions from the user's systemd directory
echo "Removing Quadlets from ~/.config/containers/systemd/..."
for file in quadlets/*; do
    rm -f ~/.config/containers/systemd/$(basename "$file")
done

# reload the systemd daemon to recognize the removed files
echo "Reloading systemd daemon..."
systemctl --user daemon-reload

echo "Teardown complete!"
echo "Your containers and services have been deleted."