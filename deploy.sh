#!/bin/bash
# Installs the podman services to systemd

# ensure the quadlets directory exists
mkdir -p ~/.config/containers/systemd/

# copy all quadlet definitions to the user's systemd directory
echo "Copying Quadlets to ~/.config/containers/systemd/..."
cp quadlets/* ~/.config/containers/systemd/

# reload the systemd daemon to recognize the new files
echo "Reloading systemd daemon..."
systemctl --user daemon-reload

# start and enable the services (enabling makes them start on boot)
echo "Starting the podman services..."
systemctl --user start \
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
    

echo "Deployment complete!"
echo "Run 'podman ps' or 'systemctl --user status backend.service' to check the status."